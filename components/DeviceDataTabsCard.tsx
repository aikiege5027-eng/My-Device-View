import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs, colorThemes, componentTokens, type TabsItem } from '@kone/mobile-design-system';
import { v1CardPadding } from './cardLayout';
import { DeviceStatisticsCard } from './DeviceStatisticsCard';
import { readDevState, writeDevState } from './devPersist';
import { RealtimeDataPanel } from './RealtimeDataPanel';

type DataTab = 'realtime' | 'statistics';
const tabs: readonly TabsItem<DataTab>[] = [
  { id: 'realtime', label: '实时数据', value: 'realtime' },
  { id: 'statistics', label: '设备统计', value: 'statistics' },
];

/**
 * 设备详情 V2：把 V1 的「实时数据」「设备统计」两张卡片合进一张卡片，顶部用页签切换。
 * 页签用设计系统 `Tabs` 的 tag 主题（Figma `27757:32407`：small、均分），
 * 下面直接复用两张卡片的内容（去掉各自的标题）。
 */
export function DeviceDataTabsCard() {
  // 选中的页签在开发预览自动刷新后保持（见 `devPersist.ts`）。
  const [tab, setTab] = useState<DataTab>(() => {
    const stored = readDevState<string>('v2DataTab', 'realtime');
    return tabs.some((item) => item.value === stored) ? (stored as DataTab) : 'realtime';
  });
  useEffect(() => writeDevState('v2DataTab', tab), [tab]);

  return (
    <View style={styles.card}>
      <Tabs
        accessibilityLabel="设备数据"
        items={tabs}
        onChange={setTab}
        style={styles.tabs}
        theme="tag"
        value={tab}
      />
      {tab === 'realtime' ? (
        <RealtimeDataPanel collapsible={false} compact showTitle={false} />
      ) : (
        <DeviceStatisticsCard showTitle={false} />
      )}
    </View>
  );
}

const colors = colorThemes.light;

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: componentTokens.dataPanel.radius,
    backgroundColor: colors.background.container,
  },
  /** 胶囊外缘与卡片内容左右边缘对齐：卡片内边距减去 tag 主题自带的外层内边距。 */
  tabs: {
    paddingHorizontal: v1CardPadding.horizontal - componentTokens.tabs.tag.outerPaddingHorizontal,
  },
});
