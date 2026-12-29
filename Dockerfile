FROM node:22-alpine AS builder
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@11.3.0 --activate

# 先复制锁文件与各子包清单，充分利用 Docker 构建层缓存
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json ./
COPY packages/core/package.json ./packages/core/
COPY packages/design-system/package.json ./packages/design-system/
COPY packages/muse-core/package.json ./packages/muse-core/
COPY packages/muse-design-system/package.json ./packages/muse-design-system/
COPY apps/desktop/package.json ./apps/desktop/
COPY apps/mobile/package.json ./apps/mobile/
COPY apps/muse-desktop/package.json ./apps/muse-desktop/
COPY apps/muse-mobile/package.json ./apps/muse-mobile/
COPY apps/studio/package.json ./apps/studio/

RUN pnpm install --frozen-lockfile

COPY packages ./packages
COPY apps ./apps

RUN pnpm --filter @grok-bot/design-system build \
  && pnpm --filter @grok-bot/core build \
  && pnpm --filter @muse/design-system build \
  && pnpm --filter @muse/core build \
  && VITE_BASE_PATH=/ pnpm --filter @grok-bot/studio build \
  && VITE_BASE_PATH=/desktop/ pnpm --filter @grok-bot/desktop build \
  && VITE_BASE_PATH=/mobile/ pnpm --filter @grok-bot/mobile build \
  && VITE_BASE_PATH=/muse-desktop/ pnpm --filter @muse/desktop build \
  && VITE_BASE_PATH=/muse-mobile/ pnpm --filter @muse/mobile build

FROM nginx:1.27-alpine AS runner

ENV PORT=8080

COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /app/apps/studio/dist /usr/share/nginx/html
COPY --from=builder /app/apps/desktop/dist /usr/share/nginx/html/desktop
COPY --from=builder /app/apps/mobile/dist /usr/share/nginx/html/mobile
COPY --from=builder /app/apps/muse-desktop/dist /usr/share/nginx/html/muse-desktop
COPY --from=builder /app/apps/muse-mobile/dist /usr/share/nginx/html/muse-mobile

EXPOSE 8080
