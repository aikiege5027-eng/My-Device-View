import React from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NavBar, colorThemes } from '@kone/mobile-design-system';

import { DeviceEventsPanel } from './DeviceEventsPanel';

type DeviceEventsViewProps = {
  onBack: () => void;
};

/**
 * 专门的「设备事件」页：包含时间范围筛选、事件分类、故障代码统计与屏蔽、故障消息列表，
 * 内容即设备详情「设备事件」页签里的 `DeviceEventsPanel`，筛选与屏蔽逻辑不变。
 */
export function DeviceEventsView({ onBack }: DeviceEventsViewProps) {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar backgroundColor={colors.background.container} barStyle="dark-content" />
      <NavBar backAccessibilityLabel="返回设备详情" onBack={onBack} title="设备事件" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <View>
          <DeviceEventsPanel />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const colors = colorThemes.light;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background.container },
  scroll: { flex: 1, backgroundColor: colors.background.page },
  scrollContent: { padding: 16 },
});
