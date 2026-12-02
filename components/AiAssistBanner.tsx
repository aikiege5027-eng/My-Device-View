import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import EventChevronRight from '../assets/event-chevron-right.svg';
import { colorThemes, typographyTokens } from '@kone/mobile-design-system';

type AiAssistBannerProps = {
  onPress: () => void;
  title: string;
};

/** 气泡路径按 24 单位绘制，实际显示尺寸由 `BADGE_SIZE` 缩放。 */
const BADGE_PATH_UNITS = 24;
const BADGE_SIZE = 22;
/** 徽标外围的白色描边宽度（px，向外延伸，不挤占主体）。 */
const BADGE_RING = 1;
/** 白色描边的不透明度。 */
const BADGE_RING_OPACITY = 0.5;
const BADGE_OUTER = BADGE_SIZE + BADGE_RING * 2;
/** 描边宽度换算成路径单位。 */
const BADGE_RING_UNITS = (BADGE_RING * BADGE_PATH_UNITS) / BADGE_SIZE;
const BADGE_VIEWBOX_UNITS = BADGE_PATH_UNITS + BADGE_RING_UNITS * 2;
/** 圆形气泡：左下角收成小圆角，像对话框的尾角。 */
const BADGE_PATH = 'M12 0A12 12 0 0 1 24 12A12 12 0 0 1 12 24H3A3 3 0 0 1 0 21V12A12 12 0 0 1 12 0Z';

/**
 * 「AI」字样画成路径而不是 `Text`：截图工具（html2canvas）渲染文字的基线与浏览器有 1px 级偏差，
 * 会让字相对气泡错位；路径与气泡在同一个 SVG 里，截图与页面完全一致。
 * 坐标沿用 24 单位气泡坐标系，字高 9.5、整体居中，再整体右倾 8°（等同原 skewX(-8deg)）。
 */
const BADGE_LABEL_A = 'M4.9 16.75L8 7.25H11L14.1 16.75H11.6L10.93 14.7H8.07L7.4 16.75ZM8.75 12.6H10.25L9.5 10.3Z';
const BADGE_LABEL_I = 'M15.2 7.25H17.6V16.75H15.2Z';
const BADGE_LABEL_TRANSFORM = 'translate(0.75 0) translate(12 12) skewX(-8) translate(-12 -12)';
/**
 * AI 入口横幅：胶囊形、浅蓝渐变底，左侧 AI 渐变徽标 + 文案，右侧箭头。
 * 样式参考用户提供的 AI 问答入口示意图，不属于共享设计系统，因此渐变色在此局部登记。
 */
export function AiAssistBanner({ onPress, title }: AiAssistBannerProps) {
  return (
    <Pressable
      accessibilityHint="进入 AI 故障分析"
      accessibilityLabel={title}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.banner, pressed && styles.pressed]}
    >
      <Svg
        height="100%"
        pointerEvents="none"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
        width="100%"
      >
        <Defs>
          <LinearGradient id="aiBannerBackground" x1="0" x2="1" y1="0" y2="1">
            <Stop offset="0" stopColor="#F8FAFF" />
            <Stop offset="0.55" stopColor="#EAF1FF" />
            <Stop offset="1" stopColor="#DCE8FF" />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#aiBannerBackground)" height="100%" width="100%" />
      </Svg>

      <View style={styles.badge}>
        <Svg
          height={BADGE_OUTER}
          pointerEvents="none"
          viewBox={`${-BADGE_RING_UNITS} ${-BADGE_RING_UNITS} ${BADGE_VIEWBOX_UNITS} ${BADGE_VIEWBOX_UNITS}`}
          width={BADGE_OUTER}
        >
          <Defs>
            <LinearGradient id="aiBadgeBackground" x1="0" x2="1" y1="0" y2="1">
              <Stop offset="0" stopColor="#C4A6FF" />
              <Stop offset="0.5" stopColor="#7B82FF" />
              <Stop offset="1" stopColor="#3A90FF" />
            </LinearGradient>
          </Defs>
          <Path d={BADGE_PATH} fill="none" stroke="#FFFFFF" strokeLinejoin="round" strokeOpacity={BADGE_RING_OPACITY} strokeWidth={BADGE_RING_UNITS * 2} />
          <Path d={BADGE_PATH} fill="url(#aiBadgeBackground)" />
          <G transform={BADGE_LABEL_TRANSFORM}>
            <Path d={BADGE_LABEL_A} fill="#FFFFFF" fillRule="evenodd" />
            <Path d={BADGE_LABEL_I} fill="#FFFFFF" />
          </G>
        </Svg>
      </View>
      <Text numberOfLines={2} style={styles.title}>{title}</Text>
      <View style={styles.chevron}>
        <EventChevronRight color={colors.text.placeholder} width={16} height={16} />
      </View>
    </Pressable>
  );
}

const colors = colorThemes.light;

const styles = StyleSheet.create({
  banner: {
    // 卡片内部上下内边距：内容（22 高）距上下边缘各 10，原为 15（minHeight 52）。
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(20, 80, 245, 0.16)',
    backgroundColor: '#FFFFFF',
  },
  pressed: { opacity: 0.72 },
  /** 描边向四周多出 BADGE_RING，靠负边距让它不影响横幅布局；不用绝对定位偏移，截图（html2canvas）才不会错位。 */
  badge: { width: BADGE_OUTER, height: BADGE_OUTER, margin: -BADGE_RING },
  title: { flex: 1, minWidth: 0, color: colors.text.primary, ...typographyTokens.body14Regular },
  /** 外包一层 View：裸 svg 在 web 上不是定位元素，会被绝对定位的渐变底盖住。 */
  chevron: { width: 16, height: 16 },
});
