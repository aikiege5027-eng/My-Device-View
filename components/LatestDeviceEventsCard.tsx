import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import EventChevronRight from '../assets/event-chevron-right.svg';
import AlarmBellIcon from '../assets/event-type-alarm-bell.svg';
import CustomerNoticeIcon from '../assets/event-type-customer-notice.svg';
import FaultIcon from '../assets/event-type-fault.svg';
import MaintenanceOrderIcon from '../assets/event-type-maintenance-order.svg';
import ModeChangeIcon from '../assets/event-type-mode-change.svg';
import RepairOrderIcon from '../assets/event-type-repair-order.svg';
import ServiceRequestIcon from '../assets/event-type-service-request.svg';
import {
  colorThemes,
  componentTokens,
  radiusTokens,
  typographyTokens,
} from '@kone/mobile-design-system';

import { v1CardPadding } from './cardLayout';
import { DataPanelTitle } from './DataPanelTitle';

type LatestEventKind =
  | 'fault'
  | 'alarmBell'
  | 'modeChange'
  | 'customerNotice'
  | 'serviceRequest'
  | 'repairOrder'
  | 'maintenanceOrder';

type LatestEvent = {
  description: string;
  id: string;
  kind: LatestEventKind;
  /** `YYYY-MM-DD HH:mm:ss`，字符串比较即可得到时间先后。 */
  occurredAt: string;
};

/**
 * 事件类型的名称、图标与底色。
 * - 名称与「设备事件」页的事件分类一致。
 * - 图标取自 Design Token China 的 Icon 库：故障消息 `alarm`、警铃消息 `notification`、
 *   模式变化 `check-rectangle`、客户通知 `usergroup`、服务需求 `user-maintenance`、
 *   走修工单 `maintenance`、保养工单 `maintanence-2`（库里的原始命名）。
 * - 底色取自 IOT Delivery 设计稿「色块交互状态」（`7217:8993`）中各消息类型的 Default 色块。
 *   这些颜色不在共享设计系统的 token 里，按 Figma 变量名在页面侧登记，不混进共享 token。
 */
const kindMeta: Record<LatestEventKind, { Icon: typeof FaultIcon; color: string; label: string }> = {
  /** `color/red-brand/400` */
  fault: { Icon: FaultIcon, color: '#FF7949', label: '故障消息' },
  /** `color/orange/400` */
  alarmBell: { Icon: AlarmBellIcon, color: '#FFB145', label: '警铃消息' },
  /** `theme/categorical/color-2` */
  modeChange: { Icon: ModeChangeIcon, color: '#0DD2E1', label: '模式变化' },
  /** `theme/categorical/color-3` */
  customerNotice: { Icon: CustomerNoticeIcon, color: '#FFCB49', label: '客户通知' },
  /** `theme/categorical/color-8` */
  serviceRequest: { Icon: ServiceRequestIcon, color: '#C4A5FF', label: '服务需求' },
  /** `color/yellow/600` */
  repairOrder: { Icon: RepairOrderIcon, color: '#CCA43D', label: '走修工单' },
  /** `color/blue/300` */
  maintenanceOrder: { Icon: MaintenanceOrderIcon, color: '#7296F9', label: '保养工单' },
};

/** 圆角矩形底 16（圆角取 `radius-small`），白色图标 12（库里的图标基准 16，按 75% 缩小）。 */
const KIND_BADGE_SIZE = 16;
const KIND_ICON_SIZE = 12;

/** 展示的最大条数：从全部事件里取发生时间最新的几条。 */
const MAX_LATEST_EVENTS = 4;

/**
 * 卡片的「现在」。模拟数据的时间是固定的（与「设备事件」页的故障消息时间一致），
 * 相对时间也以这个固定时刻为基准，保证演示时始终是「几小时前 / 几天前」而不是随真实日期漂移。
 */
const MOCK_NOW = '2025-12-12 14:30:00';

/**
 * 模拟的设备事件，覆盖「设备事件」页的 7 类事件，故意不按时间排序，
 * 由 `latestEvents` 统一取最新的几条。故障 0021 与故障消息列表里的最新一条一致。
 */
const sampleEvents: readonly LatestEvent[] = [
  { description: '0021 平层感应信号丢失', id: 'fault-0021', kind: 'fault', occurredAt: '2025-12-12 12:12:12' },
  { description: '检修模式恢复为正常服务模式', id: 'mode-0658', kind: 'modeChange', occurredAt: '2025-12-12 06:58:02' },
  { description: '轿厢内乘客按下警铃，已转接值班人员', id: 'alarm-1026', kind: 'alarmBell', occurredAt: '2025-12-10 10:26:40' },
  { description: '已通知物业：电梯将暂停服务检查', id: 'notice-0905', kind: 'customerNotice', occurredAt: '2025-11-28 09:05:18' },
  { description: '物业提交服务需求：轿厢运行时有异响', id: 'service-1530', kind: 'serviceRequest', occurredAt: '2025-09-30 15:30:55' },
  { description: '走修工单 NMT29394030204232 已创建', id: 'repair-0912', kind: 'repairOrder', occurredAt: '2025-06-18 09:12:33' },
  { description: '季度保养工单已完成', id: 'maintenance-1620', kind: 'maintenanceOrder', occurredAt: '2024-10-10 16:20:00' },
];

/** 按发生时间倒序，只保留最新的 `MAX_LATEST_EVENTS` 条。 */
const latestEvents: readonly LatestEvent[] = [...sampleEvents]
  .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
  .slice(0, MAX_LATEST_EVENTS);

/** `YYYY-MM-DD HH:mm:ss`（按本地时间）转毫秒。 */
function toMillis(value: string): number {
  const [date = '', time = ''] = value.split(' ');
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const [hour = 0, minute = 0, second = 0] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute, second).getTime();
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** 相对时间：不足 1 分钟「刚刚」，之后依次是 N分钟前 / N小时前 / N天前 / N个月前 / N年前。 */
function formatRelativeTime(occurredAt: string, now: string = MOCK_NOW): string {
  const elapsed = Math.max(0, toMillis(now) - toMillis(occurredAt));
  if (elapsed < MINUTE_MS) return '刚刚';
  if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MINUTE_MS)}分钟前`;
  if (elapsed < DAY_MS) return `${Math.floor(elapsed / HOUR_MS)}小时前`;
  const days = Math.floor(elapsed / DAY_MS);
  if (days < 30) return `${days}天前`;
  if (days < 365) return `${Math.floor(days / 30)}个月前`;
  return `${Math.floor(days / 365)}年前`;
}

type LatestDeviceEventsCardProps = {
  /** 点击右上角「所有事件」。 */
  onOpenAllEvents: () => void;
};

/** 设备详情 V1：只展示最新发生的几条事件，完整列表与筛选在「设备事件」页。 */
export function LatestDeviceEventsCard({ onOpenAllEvents }: LatestDeviceEventsCardProps) {
  return (
    <View style={styles.card}>
      <DataPanelTitle
        showAccent={false}
        action={(
          <Pressable
            accessibilityHint="查看全部设备事件并筛选"
            accessibilityLabel="所有事件"
            accessibilityRole="button"
            hitSlop={12}
            onPress={onOpenAllEvents}
            style={({ pressed }) => [styles.allEventsLink, pressed && styles.pressed]}
          >
            <Text style={styles.allEventsText}>所有事件</Text>
            <EventChevronRight
              accessibilityElementsHidden
              color={colors.text.placeholder}
              height={16}
              importantForAccessibility="no-hide-descendants"
              width={16}
            />
          </Pressable>
        )}
      >
        设备最新事件
      </DataPanelTitle>
      <View accessibilityLabel="设备最新事件列表" style={styles.list}>
        {latestEvents.map((event) => {
          const meta = kindMeta[event.kind];
          return (
            <View
              accessible
              accessibilityLabel={`${meta.label}，${event.description}，${formatRelativeTime(event.occurredAt)}，${event.occurredAt}`}
              key={event.id}
              style={styles.row}
            >
              {/* 图标徽标 + 类型名称作为一组，组内间距 6，与后面的内容之间仍是行的 8。 */}
              <View style={styles.kindGroup}>
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={[styles.kindBadge, { backgroundColor: meta.color }]}
                >
                  <meta.Icon color={colors.text.white} height={KIND_ICON_SIZE} width={KIND_ICON_SIZE} />
                </View>
                <Text numberOfLines={1} style={styles.kindLabel}>{meta.label}</Text>
              </View>
              <Text ellipsizeMode="tail" numberOfLines={1} style={styles.description}>{event.description}</Text>
              <Text style={styles.time}>{formatRelativeTime(event.occurredAt)}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const colors = colorThemes.light;
const tokens = componentTokens.dataPanel;


const styles = StyleSheet.create({
  card: {
    gap: 8,
    // 与「实时数据」「数据统计」卡片统一的内边距（见 `cardLayout.ts`）；标题、事件行、右上角入口都贴着它对齐。
    paddingHorizontal: v1CardPadding.horizontal,
    paddingVertical: v1CardPadding.vertical,
    borderRadius: tokens.radius,
    backgroundColor: colors.background.container,
  },
  /** 次要入口：14 号 Placeholder 灰文案 + 16 的 chevron（同色），不抢标题的视线。 */
  allEventsLink: { height: 24, flexDirection: 'row', alignItems: 'center', gap: 2 },
  allEventsText: { color: colors.text.placeholder, ...typographyTokens.body14Regular },
  list: { gap: 0 },
  /** 卡片底色、圆角 4、12 内边距沿用「设备事件」页的故障消息卡片；类型、内容、时间同一行。 */
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 0, paddingVertical: 3, borderRadius: radiusTokens.small },
  kindGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kindBadge: { width: KIND_BADGE_SIZE, height: KIND_BADGE_SIZE, alignItems: 'center', justifyContent: 'center', borderRadius: radiusTokens.small },
  /** 类型名称统一 4 个汉字，14 号字刚好 56 宽，各行的内容因此左对齐。 */
  kindLabel: { color: colors.text.primary, ...typographyTokens.body14Regular },
  /** 单行显示，超出可用宽度时末尾用省略号。 */
  description: { minWidth: 0, flex: 1, color: colors.text.secondary, ...typographyTokens.body14Regular },
  /** 时间弱化：次级的占位灰，不抢内容的视线。 */
  time: { color: colors.text.placeholder, ...typographyTokens.footer12Regular },
  pressed: { opacity: 0.72 },
});
