import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import ChevronGray from '../assets/dd-chevron-gray.svg';
import { colorThemes, radiusTokens, typographyTokens } from '@kone/mobile-design-system';

export type SideVersionOption<TValue extends string> = {
  /** 读屏用的完整名称，默认取 `label`。 */
  accessibilityLabel?: string;
  label: string;
  value: TValue;
};

export type SideVersionSwitcherProps<TValue extends string> = {
  accessibilityLabel?: string;
  /** 手柄的读屏名称，默认「版本切换」。 */
  handleLabel?: string;
  /** 列表里选项的叫法，用于读屏提示「展开{itemName}列表」，默认「版本」。 */
  itemName?: string;
  onChange: (value: TValue) => void;
  options: readonly SideVersionOption<TValue>[];
  /** 手柄距内容区顶部的位置，默认约 60% 处。 */
  top?: DimensionValue;
  value: TValue;
};

/**
 * 与 `VersionSwitcher` 相同的约定：`WebScreenshotTool` 会跳过 `[data-version-switcher]`，
 * 浮层不会出现在导出的截图里；原生端忽略这个未知属性。
 */
const screenshotIgnoreProps = {
  dataSet: { versionSwitcher: 'true' },
} as unknown as ViewProps;

const HANDLE_WIDTH = 16;
const HANDLE_HEIGHT = 68;
const CHEVRON_SIZE = 16;
const ANIMATION_MS = 200;
/** 手柄与版本列表共用的圆角：只用在靠内的一侧（列表左侧两个角、手柄左侧两个角），贴边的右侧是直角。 */
const PANEL_RADIUS = 12;
/** 展开后面板吸附在屏幕右缘，不留间距。 */
const EXPANDED_RIGHT_INSET = 0;

/**
 * 贴在页面右侧边缘的版本切换器，用来对比同一页面的不同改版方案。
 *
 * 默认只露出一个窄手柄；点开后从右侧滑出版本列表，选中某个版本或再点手柄即收起。
 * 仅用于原型探索：它悬浮在页面之上，不占布局空间，也不出现在截图里。
 */
export function SideVersionSwitcher<TValue extends string>({
  accessibilityLabel = '页面版本切换',
  handleLabel = '版本切换',
  itemName = '版本',
  onChange,
  options,
  top = '60%',
  value,
}: SideVersionSwitcherProps<TValue>) {
  const [expanded, setExpanded] = useState(false);
  const [listWidth, setListWidth] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      duration: ANIMATION_MS,
      easing: Easing.out(Easing.cubic),
      toValue: expanded ? 1 : 0,
      useNativeDriver: false,
    }).start();
  }, [expanded, progress]);

  // 收起时把整块面板推出屏幕右侧，只留手柄贴边；展开后面板吸附在屏幕右缘（`EXPANDED_RIGHT_INSET` = 0）。
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [listWidth + EXPANDED_RIGHT_INSET, 0],
  });

  return (
    <View
      {...screenshotIgnoreProps}
      pointerEvents="box-none"
      style={styles.layer}
    >
      <Animated.View
        accessibilityLabel={accessibilityLabel}
        pointerEvents="box-none"
        style={[styles.dock, { top, transform: [{ translateX }] }]}
      >
        <Pressable
          accessibilityHint={expanded ? `收起${itemName}列表` : `展开${itemName}列表`}
          accessibilityLabel={handleLabel}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          hitSlop={{ bottom: 8, left: 12, top: 8 }}
          onPress={() => setExpanded((current) => !current)}
          style={({ pressed }) => [styles.handle, pressed && styles.handlePressed]}
        >
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            // 下箭头顺时针转 90° 指向左，表示「向左展开」；展开后转 -90° 指向右，表示「向右收起」。
            style={{ transform: [{ rotate: expanded ? '-90deg' : '90deg' }] }}
          >
            <ChevronGray height={CHEVRON_SIZE} width={CHEVRON_SIZE} />
          </View>
        </Pressable>
        <View
          accessibilityElementsHidden={!expanded}
          accessibilityRole="tablist"
          importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
          onLayout={(event) => setListWidth(event.nativeEvent.layout.width)}
          pointerEvents={expanded ? 'auto' : 'none'}
          style={styles.list}
        >
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <Pressable
                accessibilityLabel={option.accessibilityLabel ?? option.label}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                key={option.value}
                onPress={() => {
                  if (!selected) onChange(option.value);
                  setExpanded(false);
                }}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.optionSelected,
                  pressed && !selected && styles.optionPressed,
                ]}
                testID={`side-version-${option.value}`}
              >
                <Text numberOfLines={1} style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
    </View>
  );
}

const colors = colorThemes.light;

/**
 * 手柄比版本列表矮，两块白底拼成一个带缺口的形状，因此阴影必须按「拼合后的轮廓」画，
 * 不能各画各的（否则交界处会有接缝）。网页端用 CSS `drop-shadow` 滤镜，随轮廓走；
 * 原生端把阴影加在无底色的外层容器上，iOS 会按子视图的轮廓出阴影。
 */
const dockShadow = Platform.select<ViewStyle>({
  web: { filter: 'drop-shadow(-2px 2px 6px rgba(0, 0, 0, 0.14))' } as ViewStyle,
  default: {
    shadowColor: '#000000',
    shadowOffset: { width: -2, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
});

const styles = StyleSheet.create({
  /** 铺满内容区但不拦截触摸；`overflow: hidden` 让推出屏幕的版本列表不产生横向滚动。 */
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  /**
   * 外层容器本身没有底色，只负责摆放和阴影；手柄与版本列表是并排的两块白底，
   * 手柄矮、居中，列表高，拼起来是左侧带一个小凸耳的圆角面板。
   * 收起时整体被推出屏幕，露出的只有手柄这一小块。
   */
  dock: {
    position: 'absolute',
    right: EXPANDED_RIGHT_INSET,
    flexDirection: 'row',
    alignItems: 'center',
    ...dockShadow,
  },
  handle: {
    width: HANDLE_WIDTH,
    height: HANDLE_HEIGHT,
    // 与版本列表重叠 1，避免两块白底之间在小数像素位置出现一条细缝。
    marginRight: -1,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: PANEL_RADIUS,
    borderBottomLeftRadius: PANEL_RADIUS,
    backgroundColor: colors.background.container,
  },
  handlePressed: { backgroundColor: colors.background.component },
  list: {
    gap: 4,
    padding: 8,
    paddingLeft: 8,
    borderTopLeftRadius: PANEL_RADIUS,
    borderBottomLeftRadius: PANEL_RADIUS,
    backgroundColor: colors.background.container,
  },
  option: {
    minWidth: 88,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: radiusTokens.medium,
  },
  optionPressed: { backgroundColor: colors.background.component },
  optionSelected: { backgroundColor: colors.brand.light },
  optionLabel: {
    color: colors.text.secondary,
    ...typographyTokens.body14Medium,
  },
  optionLabelSelected: { color: colors.text.brand },
});
