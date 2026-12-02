import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import HomeChevronDown from '../assets/home-chevron-down.svg';
import HomeMall from '../assets/home-mall.svg';
import { colorThemes, typographyTokens } from '@kone/mobile-design-system';

const colors = colorThemes.light;

/**
 * 数据范围（地域）行：组织图标 + 按层级用「-」连接的组织路径 + 下拉箭头。
 * 设备视界首页与设备筛选结果页共用，两处显示同一个范围。
 *
 * 目前只负责展示，不响应点击；切换范围的交互还没有设计，做出来之前不要加按钮语义。
 */
export function OrganizationScopeRow({ name }: { name: string }) {
  return (
    <View accessibilityLabel={`数据范围：${name}`} accessible style={styles.row}>
      <HomeMall accessibilityElementsHidden height={22} importantForAccessibility="no-hide-descendants" width={22} />
      <Text numberOfLines={1} style={styles.name}>{name}</Text>
      <HomeChevronDown accessibilityElementsHidden height={16} importantForAccessibility="no-hide-descendants" width={16} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1, color: colors.home.organizationText, ...typographyTokens.paragraph13Semibold, fontWeight: '500' },
});
