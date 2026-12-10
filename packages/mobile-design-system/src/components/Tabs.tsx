import React, { type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colorThemes, componentTokens, radiusTokens, typographyTokens } from '../designTokens';

const colors = colorThemes.light;
const tokens = componentTokens.tabs;

/** Figma `theme`：`normal` 文字选项卡、`tag` 胶囊、`card` 灰底上的白色卡片。 */
export type TabsTheme = 'normal' | 'tag' | 'card';
/** Figma `size`：`small` 文案 14、图标 18；`large` 文案 16、图标 20。 */
export type TabsSize = 'small' | 'large';

/** 图标槽收到的当前状态，让调用方的图标跟随 Figma 定义的前景色。 */
export type TabsIconState = {
  color: string;
  disabled: boolean;
  selected: boolean;
  size: number;
};

export type TabsItem<Value extends string | number = string> = {
  /** 覆盖默认取自 `label` 的可访问名称。 */
  accessibilityLabel?: string;
  /**
   * Figma `Badge 徽标`：`true` 为文案右上角的红色圆点，数字或字符串为数字徽标。
   * 数字徽标的读屏文案需由调用方写进 `accessibilityLabel`。
   */
  badge?: boolean | number | string;
  /** Figma `disabled`：不可点击，不触发 `onChange`。 */
  disabled?: boolean;
  /** 稳定标识，不得使用数组下标或显示文案兼作标识。 */
  id: string;
  label: string;
  /** Figma `icon=on`：文案左侧的图标槽。 */
  renderIcon?: (state: TabsIconState) => ReactNode;
  testID?: string;
  value: Value;
};

export type TabsProps<Value extends string | number = string> = {
  /** 整组选项卡的可访问名称。 */
  accessibilityLabel?: string;
  /**
   * Figma `bottomline`：选中项底部的品牌色 track。仅 `theme=normal` 有此轴，默认开启；
   * `tag` / `card` 主题没有 track。
   */
  bottomLine?: boolean;
  /**
   * Figma `isometric`：`false`（默认）为均分整行；`true` 为等距排列，每项按内容宽度
   * 左对齐，超出宽度时横向滚动。
   */
  isometric?: boolean;
  items: readonly TabsItem<Value>[];
  onChange: (value: Value) => void;
  size?: TabsSize;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  theme?: TabsTheme;
  /** 受控选中值，按 `items[].value` 匹配。 */
  value: Value;
};

/**
 * 选项卡（Figma `Tabs 选项卡`，规范页 `24386:5243`，组件集 `27382:26465`）。
 *
 * 只负责选项卡行本身；选中值由调用方受控，下方内容区由调用方渲染。
 * `theme=card` 的选中卡片在底部两侧各挖一个 9 的反向圆角，假定下方紧贴
 * `bg-color-container` 的内容区。
 */
export function Tabs<Value extends string | number = string>({
  accessibilityLabel,
  bottomLine = true,
  isometric = false,
  items,
  onChange,
  size = 'small',
  style,
  testID,
  theme = 'normal',
  value,
}: TabsProps<Value>) {
  if (__DEV__) {
    const withIcon = items.filter((item) => item.renderIcon != null).length;
    if (withIcon > 0 && withIcon < items.length) {
      console.warn(
        `Tabs: Figma 的 icon 是整组变体，同一组选项卡应全部带图标或全部不带，收到 ${withIcon}/${items.length} 项带图标。`,
      );
    }
    if (items.length < 2) console.warn('Tabs: Figma 只定义了 2–6 个选项卡。');
  }
  const rows = items.map((item, index) => (
    <TabsCell
      bottomLine={theme === 'normal' && bottomLine}
      first={index === 0}
      isometric={isometric}
      item={item}
      key={item.id}
      last={index === items.length - 1}
      onChange={onChange}
      selected={item.value === value}
      size={size}
      theme={theme}
    />
  ));
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="tablist"
      style={[styles.container, theme === 'card' ? styles.containerCard : styles.containerDivider, style]}
      testID={testID}
    >
      {isometric ? (
        <ScrollView
          contentContainerStyle={styles.row}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {rows}
        </ScrollView>
      ) : (
        <View style={styles.row}>{rows}</View>
      )}
    </View>
  );
}

function TabsCell<Value extends string | number>({
  bottomLine,
  first,
  isometric,
  item,
  last,
  onChange,
  selected,
  size,
  theme,
}: {
  bottomLine: boolean;
  first: boolean;
  isometric: boolean;
  item: TabsItem<Value>;
  last: boolean;
  onChange: (value: Value) => void;
  selected: boolean;
  size: TabsSize;
  theme: TabsTheme;
}) {
  const disabled = item.disabled === true;
  const foreground = disabled ? colors.text.disabled : selected ? colors.brand.default : colors.text.primary;
  const typography = size === 'large'
    ? selected ? typographyTokens.title16Semibold : typographyTokens.title16Regular
    : selected ? typographyTokens.body14Semibold : typographyTokens.body14Regular;
  const iconSize = tokens.iconSize[size];
  const badgeOffsetY =
    tokens.badge.offsetY[theme === 'tag' ? 'tag' : 'normal'] + (size === 'large' ? tokens.badge.largeExtraOffsetY : 0);

  const content = (
    <View style={styles.content}>
      {item.renderIcon ? (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ width: iconSize, height: iconSize }}
        >
          {item.renderIcon({ color: foreground, disabled, selected, size: iconSize })}
        </View>
      ) : null}
      <Text numberOfLines={1} style={[typography, styles.label, { color: foreground }]}>
        {item.label}
      </Text>
      {item.badge !== undefined && item.badge !== false ? (
        <Badge offsetY={badgeOffsetY} value={item.badge} />
      ) : null}
    </View>
  );

  return (
    <Pressable
      accessibilityLabel={item.accessibilityLabel ?? item.label}
      accessibilityRole="tab"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={() => {
        if (!selected) onChange(item.value);
      }}
      style={[
        styles.cell,
        isometric ? styles.cellIsometric : styles.cellDistributed,
        theme === 'tag' ? styles.cellTag : styles.cellPadded,
        theme === 'card' && selected && [
          styles.cellCardSelected,
          !first && styles.cellCardRoundLeft,
          !last && styles.cellCardRoundRight,
        ],
      ]}
      testID={item.testID}
    >
      {theme === 'tag' ? (
        <View style={[styles.capsule, selected ? styles.capsuleSelected : styles.capsuleDefault]}>{content}</View>
      ) : (
        content
      )}
      {bottomLine && selected && !disabled ? <View style={styles.track} /> : null}
      {theme === 'card' && selected ? (
        <>
          <Notch side="left" />
          <Notch side="right" />
        </>
      ) : null}
    </Pressable>
  );
}

/** 文案尾端的徽标：0 尺寸锚点上叠圆点或数字，数字徽标额外占 20 宽，避免压到相邻项。 */
function Badge({ offsetY, value }: { offsetY: number; value: true | number | string }) {
  const dot = value === true;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[styles.badgeAnchor, !dot && styles.badgeAnchorCount]}
    >
      {dot ? (
        <View style={[styles.badgeDot, { top: offsetY }]} />
      ) : (
        <View style={[styles.badgeCount, { top: offsetY }]}>
          <Text allowFontScaling={false} style={styles.badgeCountText}>{value}</Text>
        </View>
      )}
    </View>
  );
}

/**
 * `theme=card` 选中卡片底部两侧的反向圆角（Figma `union`，9×9），
 * 用内容区底色把灰色底栏切出 9 的圆角，使选中卡片与下方内容区连成一片。
 */
function Notch({ side }: { side: 'left' | 'right' }) {
  const size = tokens.card.radius;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[styles.notch, side === 'left' ? { left: -size } : { right: -size }]}
    >
      <Svg fill="none" height={size} viewBox="0 0 9 9" width={size}>
        <Path
          d={side === 'left' ? 'M0 9H9V0C9 4.97046 4.97055 9 0 9Z' : 'M9 9H0V0C0 4.97046 4.02945 9 9 9Z'}
          fill={colors.background.container}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden' },
  containerDivider: {
    borderBottomWidth: tokens.dividerWidth,
    borderBottomColor: colors.border.componentStroke,
    backgroundColor: colors.background.container,
  },
  containerCard: { backgroundColor: colors.background.component },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  cell: { height: tokens.height, alignItems: 'center', justifyContent: 'center' },
  cellDistributed: { minWidth: 0, flex: 1 },
  cellIsometric: { flexShrink: 0 },
  cellPadded: { paddingHorizontal: tokens.itemPaddingHorizontal },
  cellTag: {
    paddingHorizontal: tokens.tag.outerPaddingHorizontal,
    paddingVertical: tokens.tag.outerPaddingVertical,
  },
  cellCardSelected: { backgroundColor: colors.background.container },
  cellCardRoundLeft: { borderTopLeftRadius: tokens.card.radius },
  cellCardRoundRight: { borderTopRightRadius: tokens.card.radius },
  capsule: {
    alignSelf: 'stretch',
    height: tokens.tag.capsuleHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: tokens.tag.capsulePaddingHorizontal,
    borderRadius: radiusTokens.circle,
  },
  capsuleDefault: { backgroundColor: colors.background.component },
  capsuleSelected: { backgroundColor: colors.brand.light },
  content: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: tokens.contentGap },
  label: { minWidth: 0, flexShrink: 1, textAlign: 'center' },
  track: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    width: tokens.track.width,
    height: tokens.track.height,
    marginLeft: -tokens.track.width / 2,
    borderRadius: radiusTokens.circle,
    backgroundColor: colors.brand.default,
  },
  notch: { position: 'absolute', bottom: 0, width: tokens.card.radius, height: tokens.card.radius },
  // 稿中锚点紧跟文案、不吃 2 的图标间距，这里用负 margin 抵掉 `content` 的 gap。
  badgeAnchor: { width: 0, height: 0, marginLeft: -tokens.contentGap, alignSelf: 'center' },
  badgeAnchorCount: { width: tokens.badge.countReserveWidth },
  badgeDot: {
    position: 'absolute',
    left: tokens.badge.offsetX,
    width: tokens.badge.dotSize,
    height: tokens.badge.dotSize,
    borderRadius: radiusTokens.circle,
    backgroundColor: colors.error.default,
  },
  badgeCount: {
    position: 'absolute',
    left: tokens.badge.offsetX,
    minWidth: tokens.badge.countMinWidth,
    height: tokens.badge.countHeight,
    paddingHorizontal: tokens.badge.countPaddingHorizontal,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radiusTokens.circle,
    backgroundColor: colors.error.default,
  },
  badgeCountText: { color: colors.text.white, ...typographyTokens.footer10Semibold },
});
