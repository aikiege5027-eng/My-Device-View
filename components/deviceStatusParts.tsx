import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import HomeDeviceCloud from '../assets/home-device-cloud.svg';
import HomeDeviceCloudOff from '../assets/home-device-cloud-off.svg';
import HomeDeviceElevator from '../assets/home-device-elevator.svg';
import HomeDeviceEscalator from '../assets/home-device-escalator.svg';
import { colorThemes, typographyTokens } from '@kone/mobile-design-system';

const colors = colorThemes.light;

/**
 * 设备视界里设备卡片共用的状态部件：项目卡片展开后的设备列表（Figma `12709:13437`）
 * 与设备筛选结果页（`12709:13300`）的卡片用的是同一套 24/7、云、在线状态与健康评分行。
 */
/** 设备连接状态，对应卡片上的「在线 / 断连 / 离线」。 */
export type DeviceConnection = 'online' | 'disconnected' | 'offline';
export type DeviceHealthLevel = 'healthy' | 'attention' | 'risk';
export type DeviceKind = 'elevator' | 'escalator';

export type DeviceStatusInfo = {
  /** 异常持续天数，仅断连 / 离线时展示。 */
  abnormalDays?: number;
  /** 设备是否 24/7 服务；否则 24/7 标记置灰。 */
  allDay: boolean;
  /** 是否已连接云管家；否则云图标置灰且不显示连接状态。 */
  cloudConnected: boolean;
  connection?: DeviceConnection;
  healthLevel?: DeviceHealthLevel;
  healthScore?: number;
  kind: DeviceKind;
};

export const connectionLabels: Record<DeviceConnection, string> = {
  disconnected: '断连',
  offline: '离线',
  online: '在线',
};
const connectionColors: Record<DeviceConnection, string> = {
  disconnected: colors.warning.default,
  offline: colors.error.default,
  online: colors.success.default,
};
const healthLevelTags: Record<DeviceHealthLevel, { background: string; color: string; label: string }> = {
  attention: { background: colors.warning.light, color: colors.warning.default, label: '注意' },
  healthy: { background: colors.success.light, color: colors.success.default, label: '健康' },
  risk: { background: colors.error.light, color: colors.error.default, label: '风险' },
};

/** 读屏用的整卡描述：标题加上全部状态。 */
export function describeDevice(title: string, device: DeviceStatusInfo, extra: readonly string[] = []) {
  const healthTag = device.healthLevel ? healthLevelTags[device.healthLevel] : undefined;
  return [
    title,
    ...extra,
    device.allDay ? '24/7 服务' : null,
    device.cloudConnected ? '已连接云管家' : '未连接云管家',
    device.connection ? connectionLabels[device.connection] : null,
    device.abnormalDays !== undefined ? `异常持续 ${device.abnormalDays} 天` : null,
    device.healthScore !== undefined && healthTag ? `设备健康评分 ${device.healthScore} 分，${healthTag.label}` : null,
  ].filter(Boolean).join('，');
}

/** 62×62 的设备图标底块（电梯 / 扶梯）。 */
export function DeviceTile({ kind }: { kind: DeviceKind }) {
  const TileIcon = kind === 'escalator' ? HomeDeviceEscalator : HomeDeviceElevator;
  return <TileIcon accessibilityElementsHidden height={62} importantForAccessibility="no-hide-descendants" width={62} />;
}

/** 24/7、云图标、连接状态、异常持续天数，以及设备健康评分行。 */
export function DeviceStatusBlock({ device }: { device: DeviceStatusInfo }) {
  const CloudIcon = device.cloudConnected ? HomeDeviceCloud : HomeDeviceCloudOff;
  const healthTag = device.healthLevel ? healthLevelTags[device.healthLevel] : undefined;
  const hasScore = device.healthScore !== undefined && healthTag !== undefined;

  return (
    <View>
      <View style={styles.tagRow}>
        <View style={styles.tagGroup}>
          <View style={styles.allDayCell}>
            <View style={styles.allDay}>
              <Text style={[styles.allDayText, !device.allDay && styles.allDayTextInactive]}>24/7</Text>
            </View>
          </View>
          <View style={styles.cloudCell}>
            <CloudIcon height={16} width={16} />
          </View>
          {device.connection ? (
            <Text style={[styles.connection, { color: connectionColors[device.connection] }]}>
              {connectionLabels[device.connection]}
            </Text>
          ) : null}
        </View>
        {device.abnormalDays !== undefined ? (
          <View style={styles.abnormal}>
            <Text style={styles.abnormalText}>异常持续</Text>
            <View style={styles.abnormalDays}>
              <Text style={styles.abnormalDaysText}>{device.abnormalDays}</Text>
            </View>
            <Text style={styles.abnormalText}>天</Text>
          </View>
        ) : null}
      </View>
      {hasScore ? (
        <View style={styles.scoreRow}>
          <Text numberOfLines={1} style={styles.scoreLabel}>
            设备健康评分：<Text style={styles.scoreValue}>{device.healthScore}分</Text>
          </Text>
          <View style={[styles.healthTag, { backgroundColor: healthTag.background }]}>
            <Text style={[styles.healthTagText, { color: healthTag.color }]}>{healthTag.label}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tagRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tagGroup: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
  allDayCell: { paddingVertical: 4 },
  allDay: { padding: 2 },
  allDayText: { overflow: 'hidden', paddingHorizontal: 2, borderRadius: 1, backgroundColor: colors.brand.default, color: colors.text.white, fontSize: 8, lineHeight: 12, fontWeight: '500', textAlign: 'center' },
  allDayTextInactive: { backgroundColor: colors.home.deviceInactiveIndicator },
  cloudCell: { paddingVertical: 4 },
  connection: { padding: 4, ...typographyTokens.footer12Semibold, lineHeight: 16 },
  abnormal: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4 },
  abnormalText: { color: colors.deviceEvents.rangeInactiveText, ...typographyTokens.footer12Regular, lineHeight: 16 },
  abnormalDays: { width: 12, height: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 2, backgroundColor: colors.home.deviceAbnormalDaysBackground },
  abnormalDaysText: { color: colors.home.deviceAbnormalDaysText, ...typographyTokens.footer10Semibold, lineHeight: 12 },
  scoreRow: { height: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  scoreLabel: { minWidth: 0, flexShrink: 1, color: colors.deviceEvents.rangeInactiveText, ...typographyTokens.footer12Medium, lineHeight: 18 },
  scoreValue: { color: colors.deviceEvents.categoryInactiveText, ...typographyTokens.footer12Semibold, lineHeight: 18 },
  healthTag: { width: 42, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  healthTagText: { ...typographyTokens.footer10Regular },
});
