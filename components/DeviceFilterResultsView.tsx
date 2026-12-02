import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NavBar, Tag, colorThemes, typographyTokens } from '@kone/mobile-design-system';
import { listSelectedOptions, type DeviceFilterGroupId, type DeviceFilterSelection, type FilterableDevice } from './deviceFilter';
import { DeviceStatusBlock, DeviceTile, describeDevice } from './deviceStatusParts';
import { OrganizationScopeRow } from './OrganizationScopeRow';
import { PreviewStatusBar, useMobileChromeInsets } from './mobileChrome';

const colors = colorThemes.light;

export type DeviceFilterResultsViewProps = {
  devices: readonly FilterableDevice[];
  onBack: () => void;
  /** 点结果上方的条件标签的关闭按钮，去掉这个条件。 */
  onRemoveOption: (groupId: DeviceFilterGroupId, optionId: string) => void;
  /** 点「重新筛选」，重新打开筛选抽屉。 */
  onRefilter: () => void;
  /** 当前数据范围的组织路径，默认就是当前角色所在的层级（如分公司负责人看到分公司）。 */
  scopeName: string;
  selection: DeviceFilterSelection;
};

/**
 * 设备筛选结果页（Figma `12709:13300`）：导航栏 + 「设备（N）」与「重新筛选」+ 已选条件标签 + 设备卡片列表。

 * 导航栏下方的地域行默认显示当前角色所在的层级，目前只做展示，筛选交互后续再补。
 * 设计稿右上角还有一个搜索图标，没有对应的交互定义，这里不画。
 */
export function DeviceFilterResultsView({
  devices,
  onBack,
  onRefilter,
  onRemoveOption,
  scopeName,
  selection,
}: DeviceFilterResultsViewProps) {
  const { bottomInset, isWebPreview, topInset } = useMobileChromeInsets();
  const selected = listSelectedOptions(selection);

  return (
    <View style={styles.root} testID="device-filter-results">
      <View style={[styles.topChrome, { paddingTop: topInset }]}>
        {isWebPreview ? <PreviewStatusBar /> : null}
        <NavBar backAccessibilityLabel="返回设备视界" onBack={onBack} title="设备筛选结果" />
      </View>
      <View style={styles.scopeBar}>
        <OrganizationScopeRow name={scopeName} />
      </View>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 16 + bottomInset }]}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Text accessibilityRole="header" style={styles.count}>设备（{devices.length}）</Text>
            <Pressable
              accessibilityHint="重新打开设备筛选"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onRefilter}
            >
              <Text style={styles.refilter}>重新筛选</Text>
            </Pressable>
          </View>
          {selected.length > 0 ? (
            <View accessibilityLabel="已选筛选条件" style={styles.chips}>
              {selected.map((option) => (
                <Tag
                  closable
                  closeAccessibilityLabel={`移除筛选条件：${option.label}`}
                  key={`${option.groupId}-${option.id}`}
                  label={option.label}
                  onClose={() => onRemoveOption(option.groupId, option.id)}
                  size="large"
                  theme="primary"
                  variant="outline"
                />
              ))}
            </View>
          ) : null}
        </View>
        {devices.length === 0 ? (
          <Text style={styles.empty}>没有符合条件的设备</Text>
        ) : (
          <View style={styles.list}>
            {devices.map((device) => (
              <View
                accessible
                accessibilityLabel={describeDevice(device.title, device, [device.project, device.address])}
                key={device.id}
                style={styles.card}
              >
                <DeviceTile kind={device.kind} />
                <View style={styles.cardBody}>
                  <Text numberOfLines={1} style={styles.cardTitle}>{device.title}</Text>
                  <View style={styles.cardLocation}>
                    <Text numberOfLines={1} style={styles.cardProject}>{device.project}</Text>
                    <Text numberOfLines={1} style={styles.cardAddress}>{device.address}</Text>
                  </View>
                  <DeviceStatusBlock device={device} />
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.home.filterResultsBackground },
  topChrome: { backgroundColor: colors.background.container },
  scroll: { flex: 1 },
  content: { gap: 16, paddingHorizontal: 16 },
  scopeBar: { paddingHorizontal: 16, paddingTop: 12 },
  header: { gap: 12, paddingTop: 12 },
  headerRow: { height: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  count: { color: colors.text.primary, ...typographyTokens.title16Semibold },
  refilter: { color: colors.home.organizationText, ...typographyTokens.paragraph13Semibold },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  list: { gap: 16 },
  empty: { paddingVertical: 48, textAlign: 'center', color: colors.text.placeholder, ...typographyTokens.body14Regular },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 16, borderRadius: 12, backgroundColor: colors.background.container },
  cardBody: { minWidth: 0, flex: 1, gap: 8 },
  cardTitle: { color: colors.text.primary, ...typographyTokens.paragraph13Semibold, fontWeight: '500' },
  cardLocation: { gap: 2 },
  cardProject: { color: colors.home.deviceResultProjectText, ...typographyTokens.paragraph13Semibold, fontWeight: '400' },
  cardAddress: { color: colors.text.secondary, ...typographyTokens.paragraph13Semibold, fontWeight: '400' },
});
