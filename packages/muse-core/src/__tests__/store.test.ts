import { beforeEach, describe, expect, it, vi } from 'vitest';
import { assembleClassicalPrompt, DEFAULT_PROMPT_BUILDER_STATE } from '../seedData';
import { useMuseStore } from '../store';

describe('Muse 共享核心状态 Store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useMuseStore.getState().resetWorkspace();
  });

  it('初始种子数据包含主聊天、播客消息、虚线建议、空间与 7 大目标类别', () => {
    const s = useMuseStore.getState();
    expect(s.threads).toHaveLength(1);
    expect(s.messages.some((m) => m.kind === 'podcast')).toBe(true);
    expect(s.messages.some((m) => m.kind === 'tip')).toBe(true);
    expect(s.spaces.some((sp) => sp.id === 'space-classical-prompts')).toBe(true);
    expect(s.feedItems.length).toBeGreaterThanOrEqual(2);
    expect(s.ideas.length).toBeGreaterThanOrEqual(8);
  });

  it('支持切换浅暗主题、8 色强调色与中英文实时切换', () => {
    const s = useMuseStore.getState();
    s.setThemePreference('dark');
    expect(useMuseStore.getState().resolvedTheme).toBe('dark');
    s.setAccentId('purple');
    expect(useMuseStore.getState().accentId).toBe('purple');
    s.toggleLocale();
    expect(useMuseStore.getState().locale).toBe('en');
  });

  it('支持播客播放、快进快退 15 秒与倍速循环', () => {
    const s = useMuseStore.getState();
    s.togglePodcastPlay();
    expect(useMuseStore.getState().podcastPlayer.playing).toBe(true);
    s.skipPodcast(15);
    expect(useMuseStore.getState().podcastPlayer.currentSec).toBe(15);
    s.cyclePodcastSpeed();
    expect(useMuseStore.getState().podcastPlayer.speed).toBe(1.25);
    s.skipPodcast(-30);
    expect(useMuseStore.getState().podcastPlayer.currentSec).toBe(0);
  });

  it('支持创建并切换旁聊线程', () => {
    const id = useMuseStore.getState().createSideChat('油画研究');
    const s = useMuseStore.getState();
    expect(s.activeThreadId).toBe(id);
    expect(s.threads.some((t) => t.id === id && t.title.zh === '油画研究')).toBe(true);
    expect(s.messages.some((m) => m.threadId === id)).toBe(true);
  });

  it('触发浏览器演示建议会推进 VM 并生成 Sentinel 审批卡，审批后状态同步完成', () => {
    const tip = useMuseStore.getState().messages.find((m) => m.kind === 'tip');
    const browserSug = tip?.suggestions?.find((sg) => sg.action === 'demo_browser');
    expect(browserSug).toBeDefined();

    useMuseStore.getState().triggerSuggestion(browserSug!);
    vi.advanceTimersByTime(2100);

    const approvalMsg = useMuseStore.getState().messages.find((m) => m.kind === 'approval');
    expect(approvalMsg?.approval?.status).toBe('pending');

    useMuseStore.getState().resolveApproval(approvalMsg!.approval!.id, 'approved');
    const updatedApproval = useMuseStore.getState().messages.find((m) => m.kind === 'approval');
    const updatedVm = useMuseStore.getState().messages.find((m) => m.kind === 'vm_browser');
    expect(updatedApproval?.approval?.status).toBe('approved');
    expect(updatedVm?.vmBrowser?.status).toBe('completed');
  });

  it('支持古典油画提示词工坊拼接与创建新空间', () => {
    const prompt = assembleClassicalPrompt(DEFAULT_PROMPT_BUILDER_STATE);
    expect(prompt.zh).toContain('拉斐尔前派');
    expect(prompt.en).toContain('Pre-Raphaelite');

    const newSpaceId = useMuseStore.getState().createSpace('京都看展清单');
    expect(useMuseStore.getState().spaces.some((sp) => sp.id === newSpaceId)).toBe(true);
  });
});
