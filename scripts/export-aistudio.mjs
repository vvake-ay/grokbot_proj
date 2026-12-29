import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_SOURCE_DIR = path.resolve(__dirname, '..');
const DEFAULT_OUT_DIR = 'D:\\temp\\grokbot-aistudio';

function parseArgs(argv) {
  let sourceDir = DEFAULT_SOURCE_DIR;
  let outDir = DEFAULT_OUT_DIR;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--source' && argv[i + 1]) {
      sourceDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--source=')) {
      sourceDir = path.resolve(arg.slice('--source='.length));
    } else if (arg === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--out=')) {
      outDir = path.resolve(arg.slice('--out='.length));
    } else if (arg === '--help' || arg === '-h') {
      console.log('用法: node scripts/export-aistudio.mjs [--source <仓库目录>] [--out <输出目录>]');
      process.exit(0);
    }
  }

  return { sourceDir, outDir };
}

function assertSafeOutDir(sourceDir, outDir) {
  const normalizedOut = path.resolve(outDir);
  const parsed = path.parse(normalizedOut);
  if (normalizedOut === parsed.root) {
    throw new Error(`拒绝清空根目录：${normalizedOut}`);
  }
  const normalizedSource = path.resolve(sourceDir);
  if (
    normalizedOut === normalizedSource ||
    normalizedSource.startsWith(normalizedOut + path.sep) ||
    normalizedOut.startsWith(normalizedSource + path.sep)
  ) {
    throw new Error(`输出目录不能与源码目录重叠：${normalizedOut} vs ${normalizedSource}`);
  }
}

function copyDirFiltered(srcDir, dstDir, options = {}) {
  const { skipDirs = new Set(), skipFiles = new Set(), skipPredicate = null } = options;
  if (!fs.existsSync(srcDir)) {
    throw new Error(`缺少源目录：${srcDir}`);
  }
  fs.mkdirSync(dstDir, { recursive: true });

  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);

    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      if (skipPredicate && skipPredicate(entry.name, srcPath, true)) continue;
      copyDirFiltered(srcPath, dstPath, options);
    } else if (entry.isFile()) {
      if (skipFiles.has(entry.name)) continue;
      if (skipPredicate && skipPredicate(entry.name, srcPath, false)) continue;
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function stripDuplicateTailwindImports(cssText) {
  const lines = cssText.replace(/\r\n/g, '\n').split('\n');
  const filtered = lines.filter((line) => {
    const trimmed = line.trim();
    if (/^@import\s+["']tailwindcss["']\s*;?$/.test(trimmed)) return false;
    if (/^@source\s+/.test(trimmed)) return false;
    if (/^@import\s+["']@grok-bot\/design-system\/styles\//.test(trimmed)) return false;
    if (/^@import\s+["']@muse\/design-system\/styles\//.test(trimmed)) return false;
    return true;
  });
  return filtered.join('\n').trim();
}

function writeTextFile(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function main() {
  const { sourceDir, outDir } = parseArgs(process.argv.slice(2));
  assertSafeOutDir(sourceDir, outDir);

  console.log(`源码目录：${sourceDir}`);
  console.log(`输出目录：${outDir}`);

  // 从 studio 的 package.json 读取已验证兼容的依赖版本，过滤掉 workspace:* 与 @grok-bot/@muse 内部包
  const studioPkg = readJson(path.join(sourceDir, 'apps', 'studio', 'package.json'));
  const pickExternalDeps = (depsObj = {}) => {
    const out = {};
    for (const [name, version] of Object.entries(depsObj).sort(([a], [b]) => a.localeCompare(b))) {
      if (name.startsWith('@grok-bot/') || name.startsWith('@muse/')) continue;
      if (String(version).startsWith('workspace:')) continue;
      out[name] = version;
    }
    return out;
  };

  const exportedDependencies = pickExternalDeps(studioPkg.dependencies);
  const exportedDevDependencies = pickExternalDeps(studioPkg.devDependencies);

  const requiredRuntime = ['react', 'react-dom', 'framer-motion', 'lucide-react', 'zustand'];
  const requiredDev = [
    '@tailwindcss/vite',
    '@types/react',
    '@types/react-dom',
    '@vitejs/plugin-react',
    'tailwindcss',
    'typescript',
    'vite',
  ];
  for (const dep of requiredRuntime) {
    if (!exportedDependencies[dep]) {
      throw new Error(`apps/studio/package.json 缺少运行时依赖：${dep}`);
    }
  }
  for (const dep of requiredDev) {
    if (!exportedDevDependencies[dep]) {
      throw new Error(`apps/studio/package.json 缺少开发依赖：${dep}`);
    }
  }

  // 安全清空并重建输出目录
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outDir, { recursive: true });

  // 1. 平铺源码目录（覆盖双产品全量 9 个源码模块，跳过测试目录与子应用独立入口/样式）
  const srcOut = path.join(outDir, 'src');
  const testSkipOptions = {
    skipDirs: new Set(['__tests__', '__mocks__']),
    skipPredicate: (name, _p, isDir) =>
      !isDir && /\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name),
  };
  const appSkipOptions = {
    skipDirs: new Set(['__tests__', '__mocks__']),
    skipFiles: new Set(['main.tsx', 'index.css', 'vite-env.d.ts']),
    skipPredicate: (name, _p, isDir) =>
      !isDir && /\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name),
  };

  copyDirFiltered(
    path.join(sourceDir, 'packages', 'design-system', 'src'),
    path.join(srcOut, 'design-system'),
    testSkipOptions
  );
  copyDirFiltered(
    path.join(sourceDir, 'packages', 'core', 'src'),
    path.join(srcOut, 'core'),
    testSkipOptions
  );
  copyDirFiltered(
    path.join(sourceDir, 'packages', 'muse-design-system', 'src'),
    path.join(srcOut, 'muse-design-system'),
    {
      ...testSkipOptions,
      skipFiles: new Set(['vite-env.d.ts']),
    }
  );
  copyDirFiltered(
    path.join(sourceDir, 'packages', 'muse-core', 'src'),
    path.join(srcOut, 'muse-core'),
    testSkipOptions
  );
  copyDirFiltered(
    path.join(sourceDir, 'apps', 'desktop', 'src'),
    path.join(srcOut, 'desktop'),
    appSkipOptions
  );
  copyDirFiltered(
    path.join(sourceDir, 'apps', 'mobile', 'src'),
    path.join(srcOut, 'mobile'),
    appSkipOptions
  );
  copyDirFiltered(
    path.join(sourceDir, 'apps', 'muse-desktop', 'src'),
    path.join(srcOut, 'muse-desktop'),
    appSkipOptions
  );
  copyDirFiltered(
    path.join(sourceDir, 'apps', 'muse-mobile', 'src'),
    path.join(srcOut, 'muse-mobile'),
    appSkipOptions
  );
  copyDirFiltered(
    path.join(sourceDir, 'apps', 'studio', 'src'),
    path.join(srcOut, 'studio'),
    appSkipOptions
  );

  // 2. 合并全端自定义 CSS，消除重复 @import / @source，保留双设计系统与各端独有样式
  const studioCssRaw = fs.readFileSync(path.join(sourceDir, 'apps', 'studio', 'src', 'index.css'), 'utf8');
  const desktopCssRaw = fs.readFileSync(path.join(sourceDir, 'apps', 'desktop', 'src', 'index.css'), 'utf8');
  const mobileCssRaw = fs.readFileSync(path.join(sourceDir, 'apps', 'mobile', 'src', 'index.css'), 'utf8');
  const museDesktopCssRaw = fs.readFileSync(path.join(sourceDir, 'apps', 'muse-desktop', 'src', 'index.css'), 'utf8');
  const museMobileCssRaw = fs.readFileSync(path.join(sourceDir, 'apps', 'muse-mobile', 'src', 'index.css'), 'utf8');

  const combinedCssSections = [
    '@import "tailwindcss";',
    '@import "./design-system/styles/index.css";',
    '@import "./muse-design-system/styles/index.css";',
  ];

  const appCssEntries = [
    ['Studio', studioCssRaw],
    ['Desktop', desktopCssRaw],
    ['Mobile', mobileCssRaw],
    ['Muse Desktop', museDesktopCssRaw],
    ['Muse Mobile', museMobileCssRaw],
  ];
  for (const [label, rawCss] of appCssEntries) {
    const cleaned = stripDuplicateTailwindImports(rawCss);
    if (cleaned) {
      combinedCssSections.push('', `/* === ${label} === */`, cleaned);
    }
  }
  combinedCssSections.push('');
  writeTextFile(path.join(srcOut, 'index.css'), combinedCssSections.join('\n'));

  // 3. 写入单包入口 src/main.tsx 与 src/vite-env.d.ts
  writeTextFile(
    path.join(srcOut, 'main.tsx'),
    [
      "import { StrictMode } from 'react';",
      "import { createRoot } from 'react-dom/client';",
      "import { App } from './studio/App';",
      "import './index.css';",
      '',
      "createRoot(document.getElementById('root')!).render(",
      '  <StrictMode>',
      '    <App />',
      '  </StrictMode>',
      ');',
      '',
    ].join('\n')
  );

  writeTextFile(
    path.join(srcOut, 'vite-env.d.ts'),
    '/// <reference types="vite/client" />\n'
  );

  // 4. 写入根目录 index.html（含内联 Launch Bot #54B9A6 SVG favicon）
  writeTextFile(
    path.join(outDir, 'index.html'),
    [
      '<!doctype html>',
      '<html lang="zh-CN">',
      '  <head>',
      '    <meta charset="UTF-8" />',
      '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      '    <link',
      '      rel="icon"',
      '      type="image/svg+xml"',
      '      href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 64 64\'%3E%3Crect x=\'8\' y=\'8\' width=\'48\' height=\'48\' rx=\'18\' transform=\'rotate(-14 32 32)\' fill=\'%2354B9A6\'/%3E%3Cellipse cx=\'25\' cy=\'29\' rx=\'3.8\' ry=\'6.6\' transform=\'rotate(-16 25 29)\' fill=\'%23FDFDFC\'/%3E%3Cellipse cx=\'38\' cy=\'25.5\' rx=\'3.8\' ry=\'6.6\' transform=\'rotate(-16 38 25.5)\' fill=\'%23FDFDFC\'/%3E%3C/svg%3E"',
      '    />',
      '    <title>Replicate Anything · 复刻万物</title>',
      '  </head>',
      '  <body>',
      '    <div id="root"></div>',
      '    <script type="module" src="/src/main.tsx"></script>',
      '  </body>',
      '</html>',
      '',
    ].join('\n')
  );

  // 5. 写入扁平标准 npm package.json（零 workspace:* 与 pnpm 字段）
  const exportedPkg = {
    name: 'replicate-anything-studio',
    private: true,
    version: '0.2.0',
    type: 'module',
    scripts: {
      dev: 'vite --port=3000 --host=0.0.0.0',
      build: 'vite build',
      preview: 'vite preview',
      lint: 'tsc --noEmit',
    },
    dependencies: exportedDependencies,
    devDependencies: exportedDevDependencies,
  };
  writeTextFile(path.join(outDir, 'package.json'), `${JSON.stringify(exportedPkg, null, 2)}\n`);

  // 6. 写入 vite.config.ts（精确路径映射，更具体的 subpath 必须在前）
  writeTextFile(
    path.join(outDir, 'vite.config.ts'),
    [
      "import path from 'node:path';",
      "import { fileURLToPath } from 'node:url';",
      "import { defineConfig } from 'vite';",
      "import react from '@vitejs/plugin-react';",
      "import tailwindcss from '@tailwindcss/vite';",
      '',
      'const __dirname = path.dirname(fileURLToPath(import.meta.url));',
      '',
      'export default defineConfig({',
      '  plugins: [tailwindcss(), react()],',
      '  resolve: {',
      '    alias: [',
      '      {',
      "        find: '@grok-bot/design-system/styles',",
      "        replacement: path.resolve(__dirname, 'src/design-system/styles'),",
      '      },',
      '      {',
      "        find: '@grok-bot/design-system',",
      "        replacement: path.resolve(__dirname, 'src/design-system/index.ts'),",
      '      },',
      '      {',
      "        find: '@grok-bot/core',",
      "        replacement: path.resolve(__dirname, 'src/core/index.ts'),",
      '      },',
      '      {',
      "        find: '@grok-bot/desktop/App',",
      "        replacement: path.resolve(__dirname, 'src/desktop/DesktopApp.tsx'),",
      '      },',
      '      {',
      "        find: '@grok-bot/mobile/App',",
      "        replacement: path.resolve(__dirname, 'src/mobile/MobileApp.tsx'),",
      '      },',
      '      {',
      "        find: '@muse/design-system/styles',",
      "        replacement: path.resolve(__dirname, 'src/muse-design-system/styles'),",
      '      },',
      '      {',
      "        find: '@muse/design-system',",
      "        replacement: path.resolve(__dirname, 'src/muse-design-system/index.ts'),",
      '      },',
      '      {',
      "        find: '@muse/core',",
      "        replacement: path.resolve(__dirname, 'src/muse-core/index.ts'),",
      '      },',
      '      {',
      "        find: '@muse/desktop/App',",
      "        replacement: path.resolve(__dirname, 'src/muse-desktop/MuseDesktopApp.tsx'),",
      '      },',
      '      {',
      "        find: '@muse/mobile/App',",
      "        replacement: path.resolve(__dirname, 'src/muse-mobile/MuseMobileApp.tsx'),",
      '      },',
      '    ],',
      "    dedupe: ['react', 'react-dom', 'zustand', 'framer-motion'],",
      '  },',
      '  server: {',
      '    port: 3000,',
      "    host: '0.0.0.0',",
      '  },',
      '});',
      '',
    ].join('\n')
  );

  // 7. 写入 tsconfig.json（严格对齐 paths）
  const exportedTsConfig = {
    compilerOptions: {
      target: 'ES2022',
      lib: ['ES2022', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      moduleResolution: 'Bundler',
      jsx: 'react-jsx',
      strict: true,
      skipLibCheck: true,
      noEmit: true,
      isolatedModules: true,
      resolveJsonModule: true,
      esModuleInterop: true,
      forceConsistentCasingInFileNames: true,
      useDefineForClassFields: true,
      paths: {
        '@grok-bot/design-system/styles/*': ['./src/design-system/styles/*'],
        '@grok-bot/design-system': ['./src/design-system/index.ts'],
        '@grok-bot/core': ['./src/core/index.ts'],
        '@grok-bot/desktop/App': ['./src/desktop/DesktopApp.tsx'],
        '@grok-bot/mobile/App': ['./src/mobile/MobileApp.tsx'],
        '@muse/design-system/styles/*': ['./src/muse-design-system/styles/*'],
        '@muse/design-system': ['./src/muse-design-system/index.ts'],
        '@muse/core': ['./src/muse-core/index.ts'],
        '@muse/desktop/App': ['./src/muse-desktop/MuseDesktopApp.tsx'],
        '@muse/mobile/App': ['./src/muse-mobile/MuseMobileApp.tsx'],
      },
    },
    include: ['src'],
  };
  writeTextFile(path.join(outDir, 'tsconfig.json'), `${JSON.stringify(exportedTsConfig, null, 2)}\n`);

  // 8. 写入 AI Studio metadata.json
  const metadata = {
    name: 'Replicate Anything · 复刻万物',
    description:
      '1:1 交互产品复刻实验室：收录 xAI Grok Bot 与 Meta Muse 两套桌面端与手机端完整复刻案例，内置官网首页与同屏双端联动工作台（支持中英文与明暗主题同步）',
    requestFramePermissions: [],
  };
  writeTextFile(path.join(outDir, 'metadata.json'), `${JSON.stringify(metadata, null, 2)}\n`);

  // 9. 写入 .gitignore
  writeTextFile(
    path.join(outDir, '.gitignore'),
    ['node_modules', 'dist', '.vite', '*.local', '*.log', '.DS_Store', ''].join('\n')
  );

  console.log('导出完成：Google AI Studio 单包 Vite 项目已生成。');
}

main();
