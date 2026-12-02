import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colorThemes, componentTokens, typographyTokens } from '../designTokens';
import {
  ChevronLeftIcon,
  HouseIcon,
  MoreIcon,
  NavBarCloseIcon,
  SearchIcon,
} from '../icons';

export type NavBarAlign = 'center' | 'left';
export type NavBarSize = 'default' | 'large';

export type NavBarSearch = {
  accessibilityLabel?: string;
  onPress?: () => void;
  placeholder?: string;
};

export type NavBarProps = {
  /** `center` = Figma `type=middle`，`left` = `type=left`。`size=large` 固定左对齐。 */
  align?: NavBarAlign;
  /** 提供后在左侧显示返回箭头（`leftArrow=true`）。 */
  onBack?: () => void;
  backAccessibilityHint?: string;
  backAccessibilityLabel?: string;
  backButtonRef?: React.Ref<View>;
  /** `size=large` 时返回箭头右侧的文案，默认「返回」。 */
  backLabel?: string;
  /** 提供后在返回箭头右侧显示关闭按钮（`close=true`）。 */
  onClose?: () => void;
  closeAccessibilityLabel?: string;
  /** 提供后在右侧显示首页入口（`homeIcon=true`）。 */
  onHome?: () => void;
  homeAccessibilityLabel?: string;
  /** 提供后在右侧显示更多入口。 */
  onMore?: () => void;
  moreAccessibilityLabel?: string;
  /** 搜索框替代标题（`search=true`）。 */
  search?: NavBarSearch;
  size?: NavBarSize;
  style?: StyleProp<ViewStyle>;
  title?: string;
  titleRef?: React.Ref<Text>;
  /**
   * 去掉白底，用于页面自己在导航栏下铺了渐变 / 品牌色背景的场景。
   * Figma 的导航栏本身是 `bg-color-container` 白底。
   */
  transparent?: boolean;
};

const colors = colorThemes.light;
const tokens = componentTokens.navBar;

/**
 * 移动端顶部导航栏，Figma `NavBar 导航栏 - H5`（`27445:26679`，12 个变体）。
 * 只渲染 48 高（`size=large` 为 104）的导航栏本体；状态栏与安全区由页面负责。
 * 业务页面不得再各自用 `Text` + 返回图标拼标题栏。
 */
export function NavBar({
  align = 'center',
  backAccessibilityHint,
  backAccessibilityLabel = '返回',
  backButtonRef,
  backLabel = '返回',
  closeAccessibilityLabel = '关闭',
  homeAccessibilityLabel = '返回首页',
  moreAccessibilityLabel = '更多',
  onBack,
  onClose,
  onHome,
  onMore,
  search,
  size = 'default',
  style,
  title,
  titleRef,
  transparent = false,
}: NavBarProps) {
  const large = size === 'large';
  const centered = align === 'center' && !large && !search;
  const rightCount = (onHome ? 1 : 0) + (onMore ? 1 : 0);
  const leftWidth = tokens.edgePadding
    + (onBack ? tokens.iconSize + tokens.actionGap : 0)
    + (onClose ? tokens.iconSize + tokens.actionGap : 0);
  const rightWidth = tokens.edgePadding
    + (rightCount > 0 ? rightCount * tokens.iconSize + (rightCount - 1) * tokens.actionGap : 0);
  // 居中标题两侧对称留白，保证长标题不压住图标。
  const centerInset = Math.max(leftWidth, rightWidth) + tokens.actionGap;

  const back = onBack ? (
    <Pressable
      accessibilityHint={backAccessibilityHint}
      accessibilityLabel={backAccessibilityLabel}
      accessibilityRole="button"
      onPress={onBack}
      ref={backButtonRef}
      style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.iconFrame}>
        <ChevronLeftIcon color={colors.text.primary} height={tokens.iconSize} width={tokens.iconSize} />
      </View>
    </Pressable>
  ) : null;

  const close = onClose ? (
    <ActionButton accessibilityLabel={closeAccessibilityLabel} onPress={onClose}>
      <NavBarCloseIcon color={colors.text.primary} height={tokens.iconSize} width={tokens.iconSize} />
    </ActionButton>
  ) : null;

  const rightActions = rightCount > 0 ? (
    <View style={styles.rightActions}>
      {onHome ? (
        <ActionButton accessibilityLabel={homeAccessibilityLabel} onPress={onHome}>
          <HouseIcon color={colors.text.primary} height={tokens.iconSize} width={tokens.iconSize} />
        </ActionButton>
      ) : null}
      {onMore ? (
        <ActionButton accessibilityLabel={moreAccessibilityLabel} onPress={onMore}>
          <MoreIcon color={colors.text.primary} height={tokens.iconSize} width={tokens.iconSize} />
        </ActionButton>
      ) : null}
    </View>
  ) : null;

  const background = transparent ? null : styles.background;

  if (large) {
    return (
      <View style={[styles.largeBar, background, style]}>
        <View style={styles.largeTopRow}>
          {back}
          {onBack ? <Text style={styles.backLabel}>{backLabel}</Text> : null}
          {rightActions}
        </View>
        {title ? (
          <Text accessibilityRole="header" numberOfLines={1} ref={titleRef} style={styles.largeTitle}>{title}</Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={[styles.bar, background, style]}>
      {centered && title ? (
        <View pointerEvents="none" style={[styles.centerTitleWrap, { left: centerInset, right: centerInset }]}>
          <Text accessibilityRole="header" numberOfLines={1} ref={titleRef} style={styles.title}>{title}</Text>
        </View>
      ) : null}
      {back}
      {close}
      {search ? (
        <View style={[styles.searchSlot, onBack ? styles.searchSlotAfterBack : styles.searchSlotNoBack]}>
          <Pressable
            accessibilityLabel={search.accessibilityLabel ?? search.placeholder ?? '搜索'}
            accessibilityRole="search"
            disabled={!search.onPress}
            onPress={search.onPress}
            style={styles.search}
          >
            <SearchIcon
              color={colors.text.placeholder}
              height={tokens.searchIconSize}
              width={tokens.searchIconSize}
            />
            <Text numberOfLines={1} style={styles.searchPlaceholder}>{search.placeholder ?? '搜索'}</Text>
          </Pressable>
        </View>
      ) : null}
      {!centered && !search && title ? (
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          ref={titleRef}
          style={[styles.title, styles.leftTitle, !onBack && styles.leftTitleNoBack]}
        >
          {title}
        </Text>
      ) : null}
      {rightActions}
    </View>
  );
}

function ActionButton({
  accessibilityLabel,
  children,
  onPress,
}: React.PropsWithChildren<{ accessibilityLabel: string; onPress: () => void }>) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      // 视觉是 24×24，触控范围补到 48 高；相邻图标间距 12，横向只各补 6 以免互相覆盖。
      hitSlop={{ bottom: 12, left: 6, right: 6, top: 12 }}
      onPress={onPress}
      style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  background: { backgroundColor: colors.background.container },
  bar: {
    height: tokens.height,
    flexDirection: 'row',
    alignItems: 'center',
  },
  largeBar: {
    minHeight: tokens.largeHeight,
    paddingBottom: 16,
  },
  largeTopRow: {
    height: tokens.height,
    flexDirection: 'row',
    alignItems: 'center',
  },
  largeTitle: {
    marginTop: tokens.largeTitleTop - tokens.height,
    paddingHorizontal: tokens.titleInsetLeftNoBack,
    color: colors.text.primary,
    ...typographyTokens.title28Semibold,
  },
  /** 48×48 的触控区，24 的图标位于其中央，即距左边缘 12。 */
  backButton: {
    width: tokens.minTouchSize,
    height: tokens.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: { backgroundColor: colors.background.component },
  iconFrame: {
    width: tokens.iconSize,
    height: tokens.iconSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backLabel: {
    marginLeft: -4,
    color: colors.text.primary,
    ...typographyTokens.title16Regular,
  },
  /** 返回按钮 48 宽，标题紧随其后；让标题起点落在设计稿的 44。 */
  leftTitle: {
    flex: 1,
    marginLeft: tokens.titleInsetLeft - tokens.minTouchSize,
  },
  leftTitleNoBack: { marginLeft: tokens.titleInsetLeftNoBack },
  title: {
    color: colors.text.primary,
    ...typographyTokens.title18Semibold,
  },
  centerTitleWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButton: {
    width: tokens.iconSize,
    height: tokens.iconSize,
  },
  actionPressed: { opacity: 0.6 },
  /** 靠右对齐；设计稿右侧图标组距边缘 12，图标之间隔 12。 */
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.actionGap,
    marginLeft: 'auto',
    paddingRight: tokens.edgePadding,
  },
  /** 搜索框容器：基准宽 248，起点在返回箭头之后（或距左 12）。 */
  searchSlot: {
    flex: 1,
    maxWidth: tokens.searchWidth,
    marginRight: 31,
    paddingVertical: 8,
  },
  searchSlotNoBack: { marginLeft: tokens.edgePadding },
  /** 搜索框起点 44（返回按钮 48 宽，回收 4），整体仍止于 260，所以比无返回箭头时窄 32。 */
  searchSlotAfterBack: { marginLeft: -4, maxWidth: tokens.searchWidth - tokens.iconSize - tokens.actionGap + 4 },
  search: {
    height: tokens.searchHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.searchGap,
    paddingHorizontal: tokens.searchPaddingHorizontal,
    borderRadius: 999,
    backgroundColor: colors.background.component,
  },
  searchPlaceholder: {
    flex: 1,
    color: colors.text.placeholder,
    ...typographyTokens.body14Regular,
  },
});
