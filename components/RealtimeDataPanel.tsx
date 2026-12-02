import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ChevronGray from '../assets/chevron-gray.svg';
import IotArrowUp from '../assets/iot-arrow-up.svg';
import IotDoorCircuit from '../assets/iot-door-circuit.svg';
import IotDoorClosed from '../assets/iot-door-closed.svg';
import IotDoorOpen from '../assets/iot-door-open.svg';
import IotDoorZone from '../assets/iot-door-zone.svg';
import IotFloor from '../assets/iot-floor.svg';
import IotHumidity from '../assets/iot-humidity.svg';
import IotLevel from '../assets/iot-level.svg';
import IotMaintenance from '../assets/iot-maintenance.svg';
import IotNoise from '../assets/iot-noise.svg';
import IotSensorSpeed from '../assets/iot-sensor-speed.svg';
import IotService from '../assets/iot-service.svg';
import IotSpeed from '../assets/iot-speed.svg';
import IotTemperature from '../assets/iot-temperature.svg';
import IotVibrationHorizontal from '../assets/iot-vibration-horizontal.svg';
import IotVibrationLongitudinal from '../assets/iot-vibration-longitudinal.svg';
import IotVibrationVertical from '../assets/iot-vibration-vertical.svg';
import { colorThemes, componentTokens, typographyTokens } from '@kone/mobile-design-system';

import { v1CardPadding } from './cardLayout';
import { DataPanelTitle as SectionTitle } from './DataPanelTitle';

type MetricIconName =
  | 'floor'
  | 'speed'
  | 'service'
  | 'doorClosed'
  | 'doorOpen'
  | 'doorZone'
  | 'temperature'
  | 'humidity'
  | 'sensorSpeed'
  | 'level'
  | 'vibrationHorizontal'
  | 'vibrationLongitudinal'
  | 'vibrationVertical'
  | 'noise'
  | 'maintenance'
  | 'doorCircuit';
export type Metric = {
  label: string;
  value: string;
  unit?: string;
  icon?: MetricIconName;
  direction?: 'up';
  tone?: 'default' | 'error';
};
const realtime: Metric[] = [
  { label: '当前楼层', value: '1F [5]', icon: 'floor', direction: 'up' },
  { label: '运行速度', value: '2', unit: 'm/s', icon: 'speed' },
  { label: '服务模式', value: '正常', icon: 'service' },
  { label: '轿门A状态', value: '已关门', icon: 'doorClosed' },
  { label: '轿门B状态', value: '已开门', icon: 'doorOpen' },
  { label: '门区状态', value: '在门区', icon: 'doorZone' },
];

const doorA: Metric[] = [
  { label: '温度', value: '23.5', unit: '℃', icon: 'temperature' },
  { label: '湿度', value: '58.1', unit: '%', icon: 'humidity' },
  { label: '速度', value: '2', unit: 'm/s', icon: 'sensorSpeed' },
  { label: '平层感应', value: '水平', icon: 'level' },
  { label: '横向振动', value: '12', unit: 'mg', icon: 'vibrationHorizontal' },
  { label: '纵向振动', value: '8', unit: 'mg', icon: 'vibrationLongitudinal' },
  { label: '垂直振动', value: '4', unit: 'mg', icon: 'vibrationVertical' },
  { label: '噪音', value: '50', unit: 'dB', icon: 'noise' },
];

const doorB: Metric[] = [
  { label: '温度', value: '23.5', unit: '℃', icon: 'temperature' },
  { label: '湿度', value: '58.1', unit: '%', icon: 'humidity' },
  { label: '速度', value: '2', unit: 'm/s', icon: 'sensorSpeed' },
  { label: '平层感应', value: '水平', icon: 'level' },
  { label: '横向振动', value: '12', unit: 'mg', icon: 'vibrationHorizontal' },
  { label: '纵向振动', value: '8', unit: 'mg', icon: 'vibrationLongitudinal' },
  { label: '垂直振动', value: '4', unit: 'mg', icon: 'vibrationVertical' },
  { label: '噪音', value: '50', unit: 'dB', icon: 'noise' },
];

const machineRoom: Metric[] = [
  { label: '温度', value: '23.5', unit: '℃', icon: 'temperature' },
  { label: '湿度', value: '58.1', unit: '%', icon: 'humidity' },
  { label: '检修回路', value: '402', icon: 'maintenance' },
  { label: '厅门A回路', value: '302', icon: 'doorCircuit', tone: 'error' },
  { label: '厅门B回路', value: '302', icon: 'doorCircuit', tone: 'error' },
];

type MetricVariant = 'realtime' | 'sensor';

function MetricIcon({ icon }: { icon: MetricIconName }) {
  if (icon === 'floor') return <IotFloor width={20} height={20} />;
  if (icon === 'speed') return <IotSpeed width={20} height={20} />;
  if (icon === 'service') return <IotService width={20} height={20} />;
  if (icon === 'doorClosed') return <IotDoorClosed width={20} height={20} />;
  if (icon === 'doorOpen') return <IotDoorOpen width={20} height={20} />;
  if (icon === 'doorZone') return <IotDoorZone width={20} height={20} />;
  if (icon === 'temperature') return <IotTemperature width={20} height={20} />;
  if (icon === 'humidity') return <IotHumidity width={20} height={20} />;
  if (icon === 'sensorSpeed') return <IotSensorSpeed width={20} height={20} />;
  if (icon === 'level') return <IotLevel width={20} height={20} />;
  if (icon === 'vibrationHorizontal') return <IotVibrationHorizontal width={20} height={20} />;
  if (icon === 'vibrationLongitudinal') return <IotVibrationLongitudinal width={20} height={20} />;
  if (icon === 'vibrationVertical') return <IotVibrationVertical width={20} height={20} />;
  if (icon === 'noise') return <IotNoise width={20} height={20} />;
  if (icon === 'maintenance') return <IotMaintenance width={20} height={20} />;
  return <IotDoorCircuit width={20} height={20} />;
}

function MetricCard({ item, variant, width }: { item: Metric; variant: MetricVariant; width: number }) {
  const displayValue = `${item.value}${item.unit ?? ''}`;

  return (
    <View testID="capture-three-column-item" style={[styles.metricCard, { width }]}>
      <Text numberOfLines={1} style={styles.metricLabel}>{item.label}</Text>
      <View style={[styles.metricIconSurface, variant === 'sensor' ? styles.sensorMetricIconSurface : styles.realtimeMetricIconSurface]}>
        {item.icon && <MetricIcon icon={item.icon} />}
      </View>
      <View style={styles.metricValueRow}>
        <Text style={[styles.metricValue, item.tone === 'error' && styles.metricValueError]}>{displayValue}</Text>
        {item.direction === 'up' && <IotArrowUp width={22} height={22} />}
      </View>
    </View>
  );
}

export function MetricGrid({ data, variant = 'sensor' }: { data: Metric[]; variant?: MetricVariant }) {
  const [gridWidth, setGridWidth] = useState(0);
  const metricWidth = gridWidth > 0 ? (gridWidth - 16) / 3 : 100;

  return (
    <View
      testID="capture-three-column-grid"
      style={styles.metricGrid}
      onLayout={({ nativeEvent }) => setGridWidth(nativeEvent.layout.width)}
    >
      {data.map((item) => (
        <MetricCard key={item.label} item={item} variant={variant} width={metricWidth} />
      ))}
    </View>
  );
}

function SensorGroupDivider() {
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.sensorGroupDivider} />;
}

function SensorGroupTitle({ children }: React.PropsWithChildren) {
  return (
    <View style={styles.sensorGroupTitleRow}>
      <SensorGroupDivider />
      <Text style={styles.sensorGroupTitle}>{children}</Text>
      <SensorGroupDivider />
    </View>
  );
}

/**
 * 「实时数据」面板：默认只显示实时数据，点「展开更多」后再显示轿门 A / 轿门 B / 机房三组传感器数据。
 * AI 故障分析页与设备详情的 V1 版本共用这一份实现。
 */
export function RealtimeDataPanel({
  compact = false,
  showTitleAccent = true,
}: {
  /** 紧凑内边距（设备详情 V1 的统一卡片内边距，见 `cardLayout.ts`）。 */
  compact?: boolean;
  showTitleAccent?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={[styles.dataPanel, compact && styles.compactPanel]}>
      <View style={[styles.dataContent, compact && styles.compactDataContent]}>
        <View style={styles.dataCategory}>
          <SectionTitle showAccent={showTitleAccent}>实时数据</SectionTitle>
          <MetricGrid data={realtime} variant="realtime" />
        </View>
        {expanded && (
          <View style={[styles.sensorGroups, compact && styles.compactSensorGroups]}>
            <View style={styles.sensorGroup}>
              <SensorGroupTitle>轿门A传感器</SensorGroupTitle>
              <MetricGrid data={doorA} variant="sensor" />
            </View>
            <View style={styles.sensorGroup}>
              <SensorGroupTitle>轿门B传感器</SensorGroupTitle>
              <MetricGrid data={doorB} variant="sensor" />
            </View>
            <View style={styles.sensorGroup}>
              <SensorGroupTitle>机房传感器</SensorGroupTitle>
              <MetricGrid data={machineRoom} variant="sensor" />
            </View>
          </View>
        )}
      </View>
      <Pressable
        accessibilityLabel={expanded ? '收起更多实时数据' : '展开更多实时数据'}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [styles.expandMoreButton, pressed && styles.pressed]}
      >
        <Text style={styles.expandMoreText}>{expanded ? '收起' : '展开更多'}</Text>
        <View style={[styles.expandChevronFrame, expanded && styles.expandChevronOpen]}>
          <ChevronGray width={10} height={6} />
        </View>
      </Pressable>
    </View>
  );
}


const colors = colorThemes.light;
const dataPanelTokens = componentTokens.dataPanel;

const styles = StyleSheet.create({
  dataPanel: { paddingHorizontal: dataPanelTokens.paddingHorizontal, paddingVertical: dataPanelTokens.paddingVertical, borderRadius: dataPanelTokens.radius, gap: dataPanelTokens.contentGap, backgroundColor: colors.background.container },
  dataContent: { gap: 20 },
  dataCategory: { gap: 8 },
  sensorGroups: { gap: 24 },
  sensorGroup: { gap: 8 },
  sensorGroupTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  sensorGroupDivider: { minWidth: 0, flex: 1, height: 0, borderTopWidth: 1, borderTopColor: colors.border.componentStroke, borderStyle: 'dashed' },
  sensorGroupTitle: { color: colors.text.primary, ...typographyTokens.footer12Regular },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 8 },
  metricCard: { height: 106, padding: 4, alignItems: 'center', justifyContent: 'space-between', borderRadius: 6, backgroundColor: colors.background.secondaryContainer },
  metricLabel: { width: '100%', color: colors.text.secondary, textAlign: 'center', ...typographyTokens.footer12Regular },
  metricIconSurface: { width: 40, height: 40, padding: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  realtimeMetricIconSurface: { backgroundColor: colors.dataTile.realtimeIconBackground },
  sensorMetricIconSurface: { backgroundColor: colors.dataTile.sensorIconBackground },
  metricValueRow: { minHeight: 22, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 2 },
  metricValue: { color: colors.text.primary, ...typographyTokens.body14Semibold },
  metricValueError: { color: colors.error.default },
  expandMoreButton: { minHeight: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  expandMoreText: { color: colors.text.secondary, ...typographyTokens.body14Regular },
  expandChevronFrame: { width: 10, height: 6, alignItems: 'center', justifyContent: 'center' },
  expandChevronOpen: { transform: [{ rotate: '180deg' }] },
  /**
   * 分割线（传感器分组标题行）上下的留白相等：标题行高 20，分割线在行中线，
   * 线到下方内容 = 10 + 8；线到上方内容也取 8 + 10，所以组间距都是 8。
   * 默认版本（AI 故障分析页）仍是 20 / 24。
   */
  compactDataContent: { gap: 8 },
  compactSensorGroups: { gap: 8 },
  compactPanel: { paddingHorizontal: v1CardPadding.horizontal, paddingVertical: v1CardPadding.vertical },
  pressed: { opacity: 0.72 },
});
