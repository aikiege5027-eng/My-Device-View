import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
// Figma: My Device View「DeviceView首页」(16630:6737) 里的维保助手悬浮入口 LOGO（16630:6960 / 16630:6967），保留原色。
import AssistantLogo from '../assets/maintenance-assistant-logo.svg';
import { colorThemes, typographyTokens } from '@kone/mobile-design-system';

type MaintenanceAssistantEntryProps = {
  /** 展开时在 LOGO 右侧显示「维保 / 助手」两行文字；收起时只有 LOGO。 */
  expanded: boolean;
  /** 点击进入维保助手；内容页暂未添加，未传时入口只展示、不响应点击。 */
  onPress?: () => void;
};

const colors = colorThemes.light;
const LOGO_SIZE = 36;
const PADDING = 4;
/** Figma 展开态 LOGO 与文字间距 6；文字两行各 2 个汉字，12px 下宽 24。 */
const LABEL_GAP = 6;
const LABEL_WIDTH = 24;
const ANIMATION_MS = 200;

/**
 * 贴在页面右缘的「维保助手」悬浮入口，样式取自 Figma `16630:6966`（收起）与 `16630:6959`（展开）：
 * 品牌色底、左侧两角圆角 28、右侧贴边直角、内边距 4、36 的白底 LOGO，
 * 展开时右侧多出 12px Medium 白色两行文字「维保 / 助手」，阴影 0 6 5.7 #C4D4FF。
 * 展开 / 收起通过文字区宽度的过渡完成，入口始终贴右缘。
 */
export function MaintenanceAssistantEntry({ expanded, onPress }: MaintenanceAssistantEntryProps) {
  const progress = useRef(new Animated.Value(expanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      duration: ANIMATION_MS,
      easing: Easing.out(Easing.cubic),
      toValue: expanded ? 1 : 0,
      useNativeDriver: false,
    }).start();
  }, [expanded, progress]);

  const labelWidth = progress.interpolate({ inputRange: [0, 1], outputRange: [0, LABEL_GAP + LABEL_WIDTH] });

  return (
    <Pressable
      accessibilityHint={onPress ? '进入维保助手' : undefined}
      accessibilityLabel="维保助手"
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.entry, pressed && styles.pressed]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <AssistantLogo height={LOGO_SIZE} width={LOGO_SIZE} />
      </View>
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.labelClip, { opacity: progress, width: labelWidth }]}
      >
        <Text numberOfLines={2} style={styles.label}>{'维保\n助手'}</Text>
      </Animated.View>
    </Pressable>
  );
}

/** Figma `drop-shadow(0 6px 5.7px #C4D4FF)`：网页端用 box-shadow（随圆角走），原生端用 shadow 属性。 */
const entryShadow = Platform.select<ViewStyle>({
  web: { boxShadow: '0px 6px 5.7px #C4D4FF' } as ViewStyle,
  default: {
    shadowColor: '#C4D4FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 5.7,
    elevation: 4,
  },
});

const styles = StyleSheet.create({
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: PADDING,
    borderTopLeftRadius: 28,
    borderBottomLeftRadius: 28,
    backgroundColor: colors.brand.default,
    ...entryShadow,
  },
  /** 收起时宽度为 0 并裁掉文字；文字左侧留出 LABEL_GAP，展开后与 LOGO 间距 6。 */
  labelClip: { overflow: 'hidden', alignItems: 'flex-end' },
  label: {
    width: LABEL_WIDTH,
    color: colors.text.white,
    textAlign: 'center',
    ...typographyTokens.footer12Medium,
    // Figma 该入口文字为 12/16（两行叠放后与 36 的 LOGO 同高），比 Footer 12 的 20 行高更紧。
    lineHeight: 16,
  },
  pressed: { opacity: 0.85 },
});
