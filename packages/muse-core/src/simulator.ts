import type { MuseBiText, MuseMessage } from './types';

export function formatTimeNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatDuration(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function createVmBrowserMessage(threadId: string, idSuffix: string): MuseMessage {
  return {
    id: `msg-vm-${idSuffix}`,
    threadId,
    kind: 'vm_browser',
    timestamp: formatTimeNow(),
    title: {
      zh: 'Muse Secure VM · 实时浏览器',
      en: 'Muse Secure VM · Live Browser',
    },
    vmBrowser: {
      id: `vm-${idSuffix}`,
      url: 'https://artarchive.example.org/pre-raphaelite/shalott',
      pageTitle: {
        zh: '拉斐尔前派馆藏与光线参考档案',
        en: 'Pre-Raphaelite Archive & Lighting Notes',
      },
      status: 'running',
      progress: 28,
      cursorX: 24,
      cursorY: 36,
      steps: [
        {
          id: 'st-1',
          label: { zh: '启动隔离 Linux VM 与浏览器会话', en: 'Launch isolated Linux VM browser session' },
          done: true,
        },
        {
          id: 'st-2',
          label: { zh: '检索《夏洛特夫人》构图与烛光记录', en: 'Extract Lady of Shalott composition notes' },
          done: false,
        },
        {
          id: 'st-3',
          label: { zh: '整理可复用提示词结构并请求保存登录', en: 'Assemble reusable prompt & check login permission' },
          done: false,
        },
      ],
      extractedNote: {
        zh: '正在打开艺术参考档案页，读取光影色温与前景构图参数…',
        en: 'Opening reference archive and reading lighting temperature notes…',
      },
    },
  };
}

export function createSentinelApprovalMessage(
  threadId: string,
  idSuffix: string
): MuseMessage {
  return {
    id: `msg-apr-${idSuffix}`,
    threadId,
    kind: 'approval',
    timestamp: formatTimeNow(),
    approval: {
      id: `apr-${idSuffix}`,
      eyebrow: { zh: 'Sentinel 权限确认', en: 'Sentinel Approval' },
      title: {
        zh: '允许保存此艺术参考站的只读登录吗？',
        en: 'Save read-only login for this art archive?',
      },
      description: {
        zh: '为了下次自动整理你的古典油画书签，我需要将凭据写入加密安全存储。下单或修改设置前仍会先征求你的同意。',
        en: 'To automatically gather your saved classical painting bookmarks next time, I can store this credential in your encrypted vault. Purchases always require confirmation.',
      },
      site: 'artarchive.example.org',
      scope: { zh: '只读书签与高分辨率图注', en: 'Read-only bookmarks & captions' },
      primaryLabel: { zh: '允许并保存', en: 'Allow & Save' },
      secondaryLabel: { zh: '仅本次拒绝', en: 'Deny Once' },
      status: 'pending',
    },
  };
}

export function buildSmartReply(input: string): {
  text: MuseBiText;
  isSpaceCreation?: boolean;
  spaceTitle?: MuseBiText;
} {
  const normalized = input.trim().toLowerCase();
  if (
    normalized.includes('空间') ||
    normalized.includes('space') ||
    normalized.includes('面板') ||
    normalized.includes('dashboard')
  ) {
    const clean = input
      .replace(/^我想创建一个空间[，,：:\s]*(关于)?/, '')
      .replace(/^i want to create a space\s*(about|for)?\s*/i, '')
      .trim();
    const titleZh = clean || '我的创意灵感空间';
    const titleEn = clean || 'My Creative Space';
    return {
      isSpaceCreation: true,
      spaceTitle: { zh: titleZh, en: titleEn },
      text: {
        zh: `没问题！我已经把「${titleZh}」搭建好骨架并同步到空间库，右侧可以实时预览和继续微调。`,
        en: `Done! I scaffolded “${titleEn}” and synced it to your Spaces library—preview and refine it live on the right.`,
      },
    };
  }

  if (normalized.includes('播客') || normalized.includes('podcast')) {
    return {
      text: {
        zh: '已为你记下播客偏好。下一期我会延续「故事 + 提示词拆解」的节奏，长度控制在 4–5 分钟左右，方便通勤收听。',
        en: 'Got your podcast preference. I’ll keep future episodes around 4–5 minutes with the same story + prompt breakdown format.',
      },
    };
  }

  if (
    normalized.includes('浏览') ||
    normalized.includes('网页') ||
    normalized.includes('browser') ||
    normalized.includes('website')
  ) {
    return {
      text: {
        zh: '我已准备好在隔离的 Muse Secure VM 浏览器中执行，你可以实时观察操作步骤，涉及登录或支付时 Sentinel 会先向你确认。',
        en: 'Ready to run inside the isolated Muse Secure VM browser. You can watch every step live, and Sentinel will pause before logins or purchases.',
      },
    };
  }

  return {
    text: {
      zh: `收到：「${input.trim()}」。我已经将上下文同步到你的主对话和移动端，随时可以继续补充要求，或者直接让我把它沉淀为一个可交互「空间」。`,
      en: `Got it: “${input.trim()}”. This is synced across desktop and mobile—feel free to refine the details or ask me to turn it into an interactive Space.`,
    },
  };
}
