import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  LineChart,
  RadioButtonGroup,
  colorThemes,
  radiusTokens,
  typographyTokens,
  type RadioOption,
} from '@kone/mobile-design-system';
import { usePressAnywhere } from './pressAnywhere';
import { v1CardPadding } from './cardLayout';

type StatRange = '4h' | '24h' | '7d' | '15d' | '30d';
const ranges: readonly RadioOption<StatRange>[] = [
  { id: '4h', label: '近4小时', value: '4h', accessibilityLabel: '统计范围 近4小时' },
  { id: '24h', label: '近24小时', value: '24h', accessibilityLabel: '统计范围 近24小时' },
  { id: '7d', label: '近7天', value: '7d', accessibilityLabel: '统计范围 近7天' },
  { id: '15d', label: '近15天', value: '15d', accessibilityLabel: '统计范围 近15天' },
  { id: '30d', label: '近30天', value: '30d', accessibilityLabel: '统计范围 近30天' },
];

type StatField = { label: string; value: string; unit: string };
/** `categories` 是横轴文字（稀疏），`pointLabels` 是每个点的完整时间，用于提示框。 */
type OnlineTrend = { categories: string[]; pointLabels: string[]; rates: number[] };

/**
 * 字段统计，按 My Device View 设计稿 `14237:849` 排成 3 × 2。
 * 近30天为稿中数值，其余档位为按比例推算的演示数据。
 */
const statFields: Record<StatRange, readonly StatField[]> = {
  '4h': [
    { label: '运行次数', value: '104', unit: '次' },
    { label: '平均运行时长', value: '3.6', unit: '小时' },
    { label: '运行距离', value: '16', unit: 'KM' },
    { label: '高峰时段', value: '12~13', unit: '时' },
    { label: '访问最多楼层', value: '1', unit: 'F' },
    { label: '开关门次数', value: '431', unit: '次' },
  ],
  '24h': [
    { label: '运行次数', value: '516', unit: '次' },
    { label: '平均运行时长', value: '9.8', unit: '小时/天' },
    { label: '运行距离', value: '78', unit: 'KM' },
    { label: '高峰时段', value: '8~9', unit: '时' },
    { label: '访问最多楼层', value: '1', unit: 'F' },
    { label: '开关门次数', value: '2148', unit: '次' },
  ],
  '7d': [
    { label: '运行次数', value: '3602', unit: '次' },
    { label: '平均运行时长', value: '9.6', unit: '小时/天' },
    { label: '运行距离', value: '541', unit: 'KM' },
    { label: '高峰时段', value: '17~18', unit: '时' },
    { label: '访问最多楼层', value: '6', unit: 'F' },
    { label: '开关门次数', value: '15038', unit: '次' },
  ],
  '15d': [
    { label: '运行次数', value: '7718', unit: '次' },
    { label: '平均运行时长', value: '9.4', unit: '小时/天' },
    { label: '运行距离', value: '1162', unit: 'KM' },
    { label: '高峰时段', value: '17~18', unit: '时' },
    { label: '访问最多楼层', value: '6', unit: 'F' },
    { label: '开关门次数', value: '32251', unit: '次' },
  ],
  '30d': [
    { label: '运行次数', value: '15431', unit: '次' },
    { label: '平均运行时长', value: '9.5', unit: '小时/天' },
    { label: '运行距离', value: '2321', unit: 'KM' },
    { label: '高峰时段', value: '17~18', unit: '时' },
    { label: '访问最多楼层', value: '6', unit: 'F' },
    { label: '开关门次数', value: '64466', unit: '次' },
  ],
};

/** 与设备事件页一致的固定「当前时间」2025-12-12 14:00，演示数据不随真实日期漂移。 */
const MOCK_TODAY = { month: 12, day: 12, hour: 14 };

/** 每天的在线率（%），最后一项是今天。 */
const DAILY_RATES = [
  99.2, 98.7, 99.5, 97.8, 99.1, 99.6, 96.4, 98.9, 99.3, 99.8, 98.2, 99.0, 95.6, 98.8, 99.4,
  99.7, 97.5, 98.6, 99.2, 99.9, 98.4, 99.1, 92.3, 97.9, 99.0, 99.5, 98.1, 99.3, 98.7, 99.6,
];
/** 近24小时每 2 小时一个点的在线率（%），最后一项是当前时段。 */
const BIHOURLY_RATES = [100, 100, 98.5, 100, 99.2, 100, 96.8, 100, 100, 99.5, 100, 99.6];
/** 近4小时每 20 分钟一个点的在线率（%），最后一项是当前时刻。 */
const TWENTY_MINUTE_RATES = [100, 100, 99.4, 100, 100, 97.2, 100, 100, 100, 98.9, 100, 100, 100];

function dateLabel(daysAgo: number) {
  // 演示数据只覆盖 11 月 / 12 月。
  const day = MOCK_TODAY.day - daysAgo;
  return day > 0 ? `${MOCK_TODAY.month}/${day}` : `${MOCK_TODAY.month - 1}/${30 + day}`;
}

/** 从当前时刻往回 `minutesAgo` 分钟的「HH:mm」。 */
function timeLabel(minutesAgo: number) {
  const total = (MOCK_TODAY.hour * 60 - minutesAgo + 24 * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/**
 * 每档的取点间隔与横轴文字间隔（都从最后一个点往回数）。
 * 小时档按分钟取点，天档按天取点；没有文字的位置传空字符串（LineChart 的密集数据约定）。
 */
const trendSpecs: Record<StatRange, { rates: readonly number[]; stepMinutes?: number; labelEvery: number }> = {
  '4h': { rates: TWENTY_MINUTE_RATES, stepMinutes: 20, labelEvery: 3 },
  '24h': { rates: BIHOURLY_RATES, stepMinutes: 120, labelEvery: 2 },
  '7d': { rates: DAILY_RATES.slice(-7), labelEvery: 1 },
  '15d': { rates: DAILY_RATES.slice(-15), labelEvery: 3 },
  '30d': { rates: DAILY_RATES, labelEvery: 7 },
};

function onlineTrend(range: StatRange): OnlineTrend {
  const { labelEvery, rates, stepMinutes } = trendSpecs[range];
  const pointLabels = rates.map((_, i) => {
    const back = rates.length - 1 - i;
    return stepMinutes ? timeLabel(back * stepMinutes) : dateLabel(back);
  });
  return {
    rates: [...rates],
    pointLabels,
    categories: pointLabels.map((label, i) => ((rates.length - 1 - i) % labelEvery === 0 ? label : '')),
  };
}

/** 设备详情 V1 的「设备统计」卡片：时间维度 + 字段统计 + 日在线率趋势，三者共用一个时间维度。 */
export function DeviceStatisticsCard({ showTitle = true }: {
  /** 设备详情 V2 把标题换成了卡片顶部的页签，此时不再渲染「设备统计」标题。 */
  showTitle?: boolean;
} = {}) {
  // 默认先展示近4小时（用户要求，所有使用该卡片的设备详情版本一致）。
  const [range, setRange] = useState<StatRange>('4h');
  const hourly = trendSpecs[range].stepMinutes !== undefined;
  // 气泡对应的数据点。点页面任意位置先关闭；点在图表上时图表随即选中新的点。
  const [activePoint, setActivePoint] = useState<number | null>(null);
  usePressAnywhere(() => setActivePoint(null));
  const changeRange = (next: StatRange) => {
    setRange(next);
    setActivePoint(null);
  };
  const trend = onlineTrend(range);
  return (
    <View style={styles.card}>
      {showTitle ? <Text accessibilityRole="header" style={styles.heading}>设备统计</Text> : null}
      {/* 时间维度：设计系统单选按钮组，默认填充、小尺寸（Figma `43622:307383`）。 */}
      <RadioButtonGroup
        accessibilityLabel="统计范围"
        onChange={changeRange}
        options={ranges}
        size="small"
        value={range}
        variant="defaultFilled"
      />
      <View style={styles.grid}>
        {[0, 3].map((start) => (
          <View key={start} style={styles.row}>
            {statFields[range].slice(start, start + 3).map((field) => (
              <View
                accessibilityLabel={`${field.label} ${field.value}${field.unit}`}
                accessible
                key={field.label}
                style={styles.tile}
              >
                <Text numberOfLines={1} style={styles.tileLabel}>{field.label}</Text>
                <Text numberOfLines={1} style={styles.tileValue}>
                  {field.value}
                  <Text style={styles.tileUnit}>{field.unit}</Text>
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.trend}>
        <Text accessibilityRole="header" style={styles.trendHeading}>
          {hourly ? '在线率趋势' : '日在线率趋势'}
        </Text>
        <LineChart
          activeIndex={activePoint}
          onActiveIndexChange={setActivePoint}
          accessibilityLabel={`${hourly ? '在线率' : '日在线率'}趋势，${trend.rates.length} 个数据点，最低 ${Math.min(...trend.rates)}%，最高 ${Math.max(...trend.rates)}%`}
          categories={trend.categories}
          edgeToEdge
          formatValue={(value) => `${value}%`}
          height={CHART_HEIGHT}
          referenceLines={[{ value: REFERENCE_RATE, color: colors.error.default, showValue: true }]}
          series={[{ name: '在线率', data: trend.rates }]}
          showMarkers={range !== '30d'}
          style={styles.chart}
          tooltip
          tooltipCategories={trend.pointLabels}
          yMax={100}
        />
      </View>
    </View>
  );
}

const colors = colorThemes.light;

/**
 * My Device View `电梯实时数据卡片` 的底色（稿中裸值 `#EEF9F5`），
 * 共享设计系统里没有对应语义 token，按页面侧取值登记，不混进共享 token。
 */
const STAT_TILE_BACKGROUND = '#EEF9F5';
/** Light/Gray/Gray-6，与实时数据卡片的标签同色。 */
const GRAY_6 = '#717A80';
/** 卡片内各段之间的间距。 */
const SECTION_GAP = 16;
/** 「日在线率趋势」标题到图表的间距。 */
const TREND_HEADING_GAP = 8;
/** 在线率红色参考线的位置（%）。 */
const REFERENCE_RATE = 50;
/** 卡片内图表高度：去掉标题行后只剩坐标区，比 LineChart 默认的 320 矮。 */
const CHART_HEIGHT = 200;
/**
 * y 轴「100%」比数字列宽，LineChart 让刻度文字向画布左侧溢出最多 24。
 * 左侧补 12 让文字落在卡片内容区里，不贴到卡片边缘。
 */
const CHART_LEFT_INSET = 12;

const styles = StyleSheet.create({
  card: {
    // 各段（时间维度 / 字段统计 / 在线率趋势）之间的间距；12 太挤，按用户要求拉开到 16。
    gap: SECTION_GAP,
    paddingHorizontal: v1CardPadding.horizontal,
    paddingVertical: v1CardPadding.vertical,
    borderRadius: 12,
    backgroundColor: colors.background.container,
  },
  heading: { color: colors.text.primary, ...typographyTokens.title16Semibold },
  grid: { gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  tile: {
    minWidth: 0,
    flex: 1,
    height: 72,
    gap: 4,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radiusTokens.small,
    backgroundColor: STAT_TILE_BACKGROUND,
  },
  tileLabel: { color: GRAY_6, ...typographyTokens.footer12Regular, lineHeight: 16 },
  tileValue: { color: colors.text.primary, ...typographyTokens.title18Semibold, lineHeight: 24 },
  tileUnit: { ...typographyTokens.footer12Semibold },
  trend: { gap: TREND_HEADING_GAP },
  trendHeading: { color: colors.text.primary, ...typographyTokens.body14Medium },
  // 图表嵌在卡片里：去掉 LineChart 自带的卡片内边距、圆角和阴影。
  chart: {
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: CHART_LEFT_INSET,
    paddingRight: 0,
    borderRadius: 0,
    shadowOpacity: 0,
  },
});
