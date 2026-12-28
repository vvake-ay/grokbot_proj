import type { CSSProperties } from 'react';
import {
  BOT_MARKS,
  MEETING_INVERTED_COLORS,
  type BotShapeId,
} from './botMarksData';
import { cn } from '../components/cn';

export interface BotAvatarProps {
  /** 12 款原生几何 Blob 形状 ID */
  shape: BotShapeId;
  /** 覆盖默认角色填充色 */
  color?: string;
  /** 头像尺寸（px），默认 36 */
  size?: number;
  /** 工作态：显示 #65AFE0/#83C8F0 温和脉冲 + 低速旋转外环 */
  working?: boolean;
  /** 未读态：右上角 10×10px #1F6FEB 未读蓝点（带 2px 背景描边隔离） */
  unread?: boolean;
  /** 待审批态：右上角 #F19D38 琥珀圆点（优先级高于未读蓝点） */
  needsApproval?: boolean;
  /** 会议反色模式：白底 #FFFFFF + #3C4043 深灰双眼（用于深炭瓷砖） */
  inverted?: boolean;
  /** 无障碍标签或悬停标题 */
  title?: string;
  className?: string;
  style?: CSSProperties;
}

export function BotAvatar({
  shape,
  color,
  size = 36,
  working = false,
  unread = false,
  needsApproval = false,
  inverted = false,
  title,
  className,
  style,
}: BotAvatarProps) {
  const mark = BOT_MARKS[shape] ?? BOT_MARKS.launch;
  const headFill = inverted
    ? MEETING_INVERTED_COLORS.headFill
    : (color ?? mark.defaultColor);
  const eyeFill = inverted ? MEETING_INVERTED_COLORS.eyeFill : '#FDFDFC';

  // 小尺寸（< 24px）时稍微缩小徽标圆点，避免遮挡主体头像
  const dotSize = size >= 28 ? 10 : size >= 20 ? 8 : 6;
  // 为 working 外环留出舒适呼吸间距（大尺寸反色头像避免紧贴圆角边缘）
  const ringInset = size >= 56 ? -6 : size >= 40 ? -5 : -4;
  const showApprovalDot = needsApproval;
  const showUnreadDot = !needsApproval && unread;

  const avatarStyle = {
    width: size,
    height: size,
    '--gb-avatar-ring-inset': `${ringInset}px`,
    ...style,
  } as CSSProperties;

  return (
    <span
      className={cn('gb-bot-avatar', className)}
      style={avatarStyle}
      title={title}
      aria-label={title}
      role={title ? 'img' : undefined}
    >
      {working && (
        <>
          <span className="gb-bot-avatar__ring" aria-hidden="true" />
          <span className="gb-bot-avatar__arc" aria-hidden="true" />
        </>
      )}

      <svg
        aria-hidden="true"
        className="grok-bot-mark"
        width={size}
        height={size}
        viewBox={mark.viewBox}
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', flexShrink: 0 }}
      >
        <g transform={mark.groupTransform}>
          <path
            className="grok-bot-mark__head"
            d={mark.headPath}
            fill={headFill}
          />
          <path
            className="grok-bot-mark__eye"
            d={mark.eyePaths[0]}
            fill={eyeFill}
          />
          <path
            className="grok-bot-mark__eye"
            d={mark.eyePaths[1]}
            fill={eyeFill}
          />
        </g>
      </svg>

      {showApprovalDot && (
        <span
          className="gb-bot-avatar__badge"
          aria-hidden="true"
          style={{
            width: dotSize,
            height: dotSize,
            backgroundColor: 'var(--grok-bot-approval-dot, #F19D38)',
          }}
        />
      )}

      {showUnreadDot && (
        <span
          className="gb-bot-avatar__badge"
          aria-hidden="true"
          style={{
            width: dotSize,
            height: dotSize,
            backgroundColor: 'var(--grok-bot-unread-dot, #1F6FEB)',
          }}
        />
      )}
    </span>
  );
}
