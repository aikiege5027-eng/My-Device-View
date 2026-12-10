import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
// Figma: 客户直通车 myKONE Mobile「空状态」实例 6677:54937 → 插图「失败状态-light」I6677:54937;3569:31102（128×128）
import LoadFailedIllustration from '../assets/load-failed-light.svg';
import { colorThemes, typographyTokens } from '@kone/mobile-design-system';

type LoadFailedStateProps = {
  /** 失败提示文案，默认「数据加载失败」。 */
  message?: string;
  onRetry: () => void;
  /**
   * `page`（默认）：铺满父容器，在其中水平垂直居中，用于整页加载失败。
   * `card`：放在卡片标题下方，高度随内容，上下留固定间距。
   */
  variant?: 'page' | 'card';
};

/**
 * 数据加载失败的空状态：插图 + 「数据加载失败 重试」一行文字，在所在区域内水平垂直居中。
 * 样式取自 Figma「空状态」实例：插图 128，文字 Body 14/22，提示为 text-placeholder，重试为 brand Medium。
 */
export function LoadFailedState({ message = '数据加载失败', onRetry, variant = 'page' }: LoadFailedStateProps) {
  return (
    <View style={[styles.root, variant === 'card' ? styles.rootCard : styles.rootPage]}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.illustration}>
        <LoadFailedIllustration height={ILLUSTRATION_SIZE} width={ILLUSTRATION_SIZE} />
      </View>
      <View style={styles.messageRow}>
        <Text accessibilityRole="alert" style={styles.message}>{message}</Text>
        <Pressable
          accessibilityHint="重新加载页面数据"
          accessibilityLabel="重试"
          accessibilityRole="button"
          hitSlop={12}
          onPress={onRetry}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.retry}>重试</Text>
        </Pressable>
      </View>
    </View>
  );
}

const ILLUSTRATION_SIZE = 128;
/**
 * Figma 插图的 128×128 画框里，图形上方留白 15.6、下方留白 13.25（左右 11.4 / 12.25），
 * 按画框居中时看得见的内容（图形顶部 → 文字底部）会整体偏下约 8。
 * 用负的上边距把上方留白移出布局，使「图形顶部到文字底部」在灰色区域内垂直居中；
 * 下方留白保留，作为图形与文字之间的间距（与设计稿一致）。左右留白相差不足 1，不做处理。
 */
const ILLUSTRATION_TOP_WHITESPACE = 15.6;
const colors = colorThemes.light;

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 48 },
  rootPage: { flex: 1 },
  /** 卡片内：插图上方留白已被负边距移出，上下各 16 让图形与卡片标题、卡片底边保持相同距离。 */
  rootCard: { paddingVertical: 16 },
  illustration: { marginTop: -ILLUSTRATION_TOP_WHITESPACE },
  /** Figma 里两段文字之间是一个空格（14px 下约 4px 宽）。 */
  messageRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  message: { color: colors.text.placeholder, ...typographyTokens.body14Regular },
  retry: { color: colors.brand.default, ...typographyTokens.body14Medium },
  pressed: { opacity: 0.72 },
});
