import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from '../rn-svg-stub';
import {
  DefaultIcon,
  ErrorIcon,
  InfoIcon,
  SuccessIcon,
  WarningIcon,
  defaultToastStyles,
  resolveToastColors,
} from 'blip-toast';
import type { ToastPhase, ToastStyleOverrides } from 'blip-toast';
import { fonts } from '../theme';

const PHASE_ICONS = {
  default: DefaultIcon,
  success: SuccessIcon,
  error: ErrorIcon,
  warning: WarningIcon,
  info: InfoIcon,
} as const;

const PROGRESS: Record<ToastPhase, string> = {
  loading: '#1E88E5',
  default: '#999',
  success: '#4CAF50',
  error: '#E53935',
  warning: '#C49000',
  info: '#1E88E5',
};

/** The library's spinner path, rotated by the caller instead of Animated.loop. */
export function Spinner({ size = 18, color, rotate }: { size?: number; color: string; rotate: number }) {
  return (
    <div style={{ width: size, height: size, rotate: `${rotate}deg` }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </Svg>
    </div>
  );
}

export function phaseIcon(phase: ToastPhase, color: string, spin = 0, size = 18): ReactNode {
  if (phase === 'loading') return <Spinner size={size} color={color} rotate={spin} />;
  const Icon = PHASE_ICONS[phase];
  return <Icon size={size} color={color} />;
}

export interface ToastCardProps {
  phase: ToastPhase;
  title: ReactNode;
  description?: ReactNode;
  action?: string;
  theme?: 'light' | 'dark';
  timestamp?: string | null;
  /** 0–1: how far the body (description/action) has opened. */
  expand?: number;
  /** 0–1 remaining, or null for no progress bar. */
  progress?: number | null;
  /** Rotation for the loading spinner, in degrees. */
  spin?: number;
  /** Replaces the phase icon (the `icon` option / `slots.Icon`). */
  icon?: ReactNode;
  /** Overrides the accent colour (for phase cross-fades). */
  accent?: string;
  fillColor?: string;
  borderColor?: string;
  borderWidth?: number;
  styles?: ToastStyleOverrides;
  /** Replaces the built-in action button (`slots.ActionButton`). */
  actionNode?: ReactNode;
  width?: number;
}

export function ToastCard({
  phase,
  title,
  description,
  action,
  theme = 'light',
  timestamp = '9:41 AM',
  expand = description || action ? 1 : 0,
  progress = null,
  spin = 0,
  icon,
  accent,
  fillColor,
  borderColor,
  borderWidth,
  styles,
  actionNode,
  width = 360,
}: ToastCardProps) {
  const colors = resolveToastColors(phase, { fillColor, borderColor }, theme);
  const tint = accent ?? colors.accent;
  const hasBody = Boolean(description || action);

  return (
    <View
      style={[
        defaultToastStyles.wrapper,
        {
          width,
          backgroundColor: colors.background,
          borderColor: borderColor || 'transparent',
          borderWidth: borderWidth || 0,
        },
        styles?.wrapper,
      ]}
    >
      <View
        style={[
          defaultToastStyles.content,
          { backgroundColor: colors.surface, borderRadius: 20 },
          styles?.content,
        ]}
      >
        <View style={[defaultToastStyles.header, styles?.header]}>
          <View style={[defaultToastStyles.iconWrapper, styles?.iconWrapper]}>
            {icon ?? phaseIcon(phase, tint, spin)}
          </View>
          <Text
            numberOfLines={1}
            style={[defaultToastStyles.title, { color: tint, fontFamily: fonts.sans }, styles?.title]}
          >
            {title}
          </Text>
          {timestamp ? (
            <Text style={[defaultToastStyles.timestamp, { fontFamily: fonts.sans }, styles?.timestamp]}>
              {timestamp}
            </Text>
          ) : null}
        </View>

        {hasBody ? (
          <div style={{ overflow: 'hidden', maxHeight: expand * 140, opacity: expand }}>
            <View style={[defaultToastStyles.body, styles?.body]}>
              {description ? (
                <Text
                  style={[
                    defaultToastStyles.description,
                    { color: colors.text, fontFamily: fonts.sans },
                    styles?.description,
                  ]}
                >
                  {description}
                </Text>
              ) : null}
              {action && actionNode ? actionNode : null}
              {action && !actionNode ? (
                <View
                  style={[
                    defaultToastStyles.actionButton,
                    { backgroundColor: `${tint}20` },
                    styles?.actionButton,
                  ]}
                >
                  <Text
                    style={[
                      defaultToastStyles.actionText,
                      { color: tint, fontFamily: fonts.sans },
                      styles?.actionText,
                    ]}
                  >
                    {action}
                  </Text>
                </View>
              ) : null}
            </View>
          </div>
        ) : null}

        {progress !== null ? (
          <View
            style={[
              defaultToastStyles.progressBar,
              { height: 3, borderRadius: 2, backgroundColor: 'rgba(0, 0, 0, 0.06)', overflow: 'hidden' },
              styles?.progressBar,
            ]}
          >
            <div
              style={{
                height: '100%',
                borderRadius: 2,
                backgroundColor: PROGRESS[phase],
                scale: `${progress} 1`,
                transformOrigin: 'left',
              }}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}
