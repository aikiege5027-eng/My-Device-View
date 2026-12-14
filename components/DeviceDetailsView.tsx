import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ArrowUp from '../assets/dd-arrow-up.svg';
import Building from '../assets/dd-building.svg';
import Check from '../assets/dd-check.svg';
import ChevronGray from '../assets/dd-chevron-gray.svg';
import ChevronBlue from '../assets/dd-chevron-blue.svg';
import ChevronGray5 from '../assets/dd-chevron-gray5.svg';
import ChevronWhite from '../assets/dd-chevron-white.svg';
import Dashboard from '../assets/dd-dashboard.svg';
import DividerDashed from '../assets/dd-divider-dashed.svg';
import Elevator from '../assets/dd-elevator-filled.svg';
import ElevatorDoor from '../assets/dd-elevator-door.svg';
import Location from '../assets/dd-location.svg';
import Wifi from '../assets/dd-wifi.svg';
import ReportWave from '../assets/report-wave.svg';
import { NavBar, colorThemes, componentTokens, typographyTokens } from '@kone/mobile-design-system';

import { DeviceEventsPanel } from './DeviceEventsPanel';
import { DeviceDataTabsCard } from './DeviceDataTabsCard';
import { DeviceEventsView } from './DeviceEventsView';
import { DeviceStatisticsCard } from './DeviceStatisticsCard';
import { PressAnywhereRoot } from './pressAnywhere';
import { LatestDeviceEventsCard } from './LatestDeviceEventsCard';
import { readDevState, writeDevState } from './devPersist';
import { RealtimeDataPanel } from './RealtimeDataPanel';
import { SideVersionSwitcher, type SideVersionOption } from './SideVersionSwitcher';

type DetailTab = 'realtime' | 'trend' | 'summary' | 'events';
/** 改版探索：`current` 是目前的页面；`v1` 保留顶部概览卡片，下方依次是「设备最新事件」（只列最新几条，所有事件进专门页面）「实时数据」（AI 故障分析页同款，默认收起、可展开更多）「数据统计」三张卡片。 */
/** `v2`：在 V1 基础上把「实时数据」「设备统计」合进一张卡片，用页签并列切换。 */
/** `v3`：当前版本的页签结构不变，只把「设备事件」页签移到「实时状态」之后。 */
type DetailsVersion = 'current' | 'v1' | 'v2' | 'v3';
/**
 * 切换器里的显示名称与顺序按用户要求重排：原 V3 显示为「V1」、原 V1 显示为「V2」、原 V2 显示为「V3」。
 * 内部 id（`v1` / `v2` / `v3`）不变，代码与注释里的 `v1` 等仍指原来的版本内容，开发预览记住的版本也不受影响。
 */
const versionOptions: readonly SideVersionOption<DetailsVersion>[] = [
  { label: '当前版本', value: 'current' },
  { label: 'V1', value: 'v3' },
  { label: 'V2', value: 'v1' },
  { label: 'V3', value: 'v2' },
];
/**
 * 设为 `EXPO_PUBLIC_HIDE_EXPLORATIONS=1` 时不渲染版本切换器，页面固定为「当前版本」。
 * GitHub Pages 构建（`build:pages`）原先设置该变量；按用户要求已去掉，线上也显示版本切换器。
 */
const SHOW_EXPLORATIONS = process.env.EXPO_PUBLIC_HIDE_EXPLORATIONS !== '1';
type SensorValue = { label: string; value: string; unit?: string };

type DeviceDetailsViewProps = {
  backButtonRef?: React.Ref<View>;
  onBack: () => void;
};

const tabs: readonly { id: DetailTab; label: string }[] = [
  { id: 'realtime', label: '实时状态' },
  { id: 'trend', label: '日在线率趋势' },
  { id: 'summary', label: '数据统计' },
  { id: 'events', label: '设备事件' },
];
/** V3 的页签顺序：实时状态、设备事件、日在线率趋势、数据统计。 */
const v3TabOrder: readonly DetailTab[] = ['realtime', 'events', 'trend', 'summary'];
const v3Tabs = v3TabOrder.map((id) => tabs.find((tab) => tab.id === id)!);

const doorASensors: readonly SensorValue[] = [
  { label: '温度', value: '23.5', unit: '℃' },
  { label: '湿度', value: '23.5', unit: '%' },
  { label: '速度', value: '2.1', unit: 'm/s' },
  { label: '平层感应上', value: '0' },
  { label: '平层感应下', value: '1' },
];

const doorBSensors: readonly SensorValue[] = [
  { label: '温度', value: '23.5', unit: '℃' },
  { label: '湿度', value: '23.5', unit: '%' },
  { label: '速度', value: '2.1', unit: 'm/s' },
  { label: '平层感应上', value: '−−' },
  { label: '平层感应下', value: '−−' },
];

const machineRoomSensors: readonly SensorValue[] = [
  { label: '温度', value: '23.5', unit: '℃' },
  { label: '湿度', value: '23.5', unit: '%' },
  { label: '检修回路', value: '402' },
  { label: '厅门A回路', value: '403' },
  { label: '厅门B回路', value: '403' },
  { label: '轿门A回路', value: '406' },
  { label: '轿门B回路', value: '402' },
];

/** 16×16 的右指向箭头：设计稿用 `chevron-down` 实例旋转 -90°（展开态不旋转，朝下）。 */
function ArrowChevron({ expanded = false, Icon }: { expanded?: boolean; Icon: typeof ChevronGray }) {
  return (
    <View style={[styles.chevronBox, !expanded && styles.chevronRight]}>
      <Icon accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={16} height={16} />
    </View>
  );
}

/**
 * 概览卡片第 2 页：云管家 / 物联卡（Figma `15547:6676`）。
 * 设计稿里「云管家」在线状态与公告栏两个变体是隐藏层，这里只实现可见的物联卡 + CPUc 行。
 * 物联卡行的箭头、「展开其他模块」在设计稿中没有目标页面，暂不挂交互。
 */
function IotModuleCard() {
  return (
    <View style={styles.iotCard}>
      <View style={styles.iotTop}>
        <View style={styles.iotSim}>
          <Wifi accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={20} height={20} />
          <View style={styles.iotSimBody}>
            <View style={styles.iotSimTitleRow}>
              <Text style={styles.iotSimTitle}>物联卡</Text>
              <ArrowChevron Icon={ChevronGray} />
            </View>
            <Text style={styles.iotSimStatus}>正常</Text>
          </View>
        </View>
      </View>
      <View style={styles.iotModuleRow}>
        <Text style={[styles.iotModuleText, styles.iotModuleName]}>CPUc</Text>
        <Text style={[styles.iotModuleText, styles.iotModuleSn]}>108AZ214300624</Text>
        <Text style={[styles.iotModuleText, styles.iotModuleVersion]}>2.0.26.3</Text>
        <Text style={styles.iotModuleStatus}>在线</Text>
      </View>
      <View style={styles.iotFooter}>
        <DividerDashed accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width="100%" height={1} />
        <View style={styles.iotExpand}>
          <Text style={styles.iotExpandText}>展开其他模块</Text>
          <ChevronBlue accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={16} height={16} />
        </View>
      </View>
    </View>
  );
}

function DeviceOverview() {
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState('');
  const [savedNote, setSavedNote] = useState('缆绳有些磨损 看情况换一根。');
  // 概览卡片可左滑到第 2 页（云管家 / 物联卡）。两张卡片在整屏宽度里横向滑动，
  // 卡片之间保持 16 的间距；一次滑动一张卡片（步长 = 卡片宽 + 间距）。
  // 滑动过程中容器取两页的较高值，保证两张卡片都完整显示、不被裁切；
  // 停稳后再把高度收到当前页的高度，第 2 页更矮时下方页签随之上移，不留空白。
  const [screenWidth, setScreenWidth] = useState(375);
  const [pageHeights, setPageHeights] = useState<readonly [number, number]>([350, 230]);
  const [page, setPage] = useState(0);
  const pagerRef = useRef<ScrollView>(null);
  const heightAnim = useRef(new Animated.Value(350)).current;
  const swiping = useRef(false);
  const dragging = useRef(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pageHeightsRef = useRef(pageHeights);
  pageHeightsRef.current = pageHeights;
  const cardWidth = screenWidth - PAGE_MARGIN * 2;
  const pageStride = cardWidth + PAGE_GAP;

  const animateHeightTo = (height: number) => {
    Animated.timing(heightAnim, { duration: 160, toValue: height, useNativeDriver: false }).start();
  };
  const pageAt = (offsetX: number): 0 | 1 => (Math.round(offsetX / Math.max(pageStride, 1)) === 0 ? 0 : 1);
  /**
   * 滑动停下后收尾：先吸附到最近一页（网页端没有原生吸附，停在两页之间时要自己对齐），
   * 只有真正停在某一页上才把容器高度收到该页高度，绝不在两张卡片都露出一部分时收高度。
   */
  const settle = (offsetX: number) => {
    const index = pageAt(offsetX);
    const target = index * pageStride;
    if (Math.abs(offsetX - target) > 1) {
      pagerRef.current?.scrollTo({ animated: true, x: target });
      return;
    }
    swiping.current = false;
    animateHeightTo(pageHeightsRef.current[index]);
  };
  const handlePagerScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    setPage(pageAt(offsetX));
    if (!swiping.current) {
      swiping.current = true;
      animateHeightTo(Math.max(...pageHeightsRef.current));
    }
    // 没有拖拽事件的场景（点击分页点的滚动动画、网页端滚轮）：滚动停下一小会儿后收高度。
    if (settleTimer.current) clearTimeout(settleTimer.current);
    if (!dragging.current) settleTimer.current = setTimeout(() => settle(offsetX), 140);
  };
  const measurePage = (index: 0 | 1) => (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    setPageHeights((current) => (current[index] === height
      ? current
      : (index === 0 ? [height, current[1]] : [current[0], height])));
  };

  // 页面高度变化（如展开「更多基础信息」）时，容器跟随当前页；滑动中则保持较高值。
  useEffect(() => {
    animateHeightTo(swiping.current ? Math.max(...pageHeights) : pageHeights[page === 0 ? 0 : 1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageHeights]);
  useEffect(() => () => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
  }, []);

  const submitNote = () => {
    const nextNote = note.trim();
    if (!nextNote) return;
    setSavedNote(nextNote);
    setNote('');
  };

  return (
    <View style={styles.overviewSection}>
      <View style={styles.deviceTitleRow}>
        <Text numberOfLines={1} style={styles.deviceTitle}>30267187 | B7号L3</Text>
        <Elevator accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={24} height={24} />
        <View style={styles.alwaysBadge}><Text style={styles.alwaysText}>24/7</Text></View>
      </View>

      <Animated.View style={[styles.pager, { height: heightAnim }]}>
        <ScrollView
          contentContainerStyle={styles.pagerContent}
          decelerationRate="fast"
          disableIntervalMomentum
          horizontal
          onLayout={(event) => setScreenWidth(event.nativeEvent.layout.width)}
          onMomentumScrollEnd={(event) => {
            dragging.current = false;
            if (settleTimer.current) clearTimeout(settleTimer.current);
            settle(event.nativeEvent.contentOffset.x);
          }}
          onScroll={handlePagerScroll}
          onScrollBeginDrag={() => { dragging.current = true; }}
          onScrollEndDrag={(event) => {
            dragging.current = false;
            // 松手时已经停在吸附点（没有惯性滚动）则直接收高度，否则等 onMomentumScrollEnd。
            const { contentOffset, velocity } = event.nativeEvent;
            if (Math.abs(velocity?.x ?? 0) < 0.05) settle(contentOffset.x);
          }}
          ref={pagerRef}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={pageStride}
        >
          <View onLayout={measurePage(0)} style={{ width: cardWidth }}>
                  <View style={styles.infoCard}>
                    <View style={styles.basicInfo}>
                      <View style={styles.infoLine}>
                        <Building accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={16} height={16} />
                        <Text numberOfLines={1} style={styles.infoText}>苏州大学附属第一医院</Text>
                      </View>
                      <View style={styles.infoLine}>
                        <Location accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={16} height={16} />
                        <Text numberOfLines={1} style={styles.infoText}>苏州市姑苏区平海路899号</Text>
                      </View>
                    </View>

                    <Pressable
                      accessibilityHint="查看设备健康报告详情"
                      accessibilityRole="button"
                      onPress={() => Alert.alert('设备健康报告', '当前评分 88 分，状态为“注意”。')}
                      style={({ pressed }) => [styles.reportCard, pressed && styles.pressed]}
                    >
                      <ReportWave accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width="100%" height="100%" style={StyleSheet.absoluteFill} />
                      {/* 设计稿渲染图中没有 `点击查看大图 [F]` 的 10% 纹理层，故不再叠加 `report-texture.png`。 */}
                      <Text numberOfLines={1} style={styles.reportTitle}>设备健康报告</Text>
                      <Text style={styles.reportTip}>设备分数于每日中午12点更新</Text>
                      <View style={styles.reportScoreRow}>
                        <Text style={styles.reportScore}>88<Text style={styles.reportScoreUnit}>分</Text></Text>
                        <Text style={styles.reportStatus}>状态：<Text style={styles.reportStatusStrong}>注意</Text></Text>
                      </View>
                      {/* 设计稿：80×28 的按钮在卡片内垂直居中，距右 20；文案左起 10，箭头框左起 68。 */}
                      <View style={styles.reportLinkBox}>
                        <Text style={styles.reportLink}>报告详情</Text>
                        <View style={styles.reportLinkChevron}>
                          <ArrowChevron Icon={ChevronWhite} />
                        </View>
                      </View>
                    </Pressable>

                    <View style={styles.noteArea}>
                      <View style={styles.noteRow}>
                        <View style={styles.noteCopy}>
                          <Text numberOfLines={1} style={styles.noteText}>
                            <Text style={styles.noteLabel}>{'备注 : '}</Text>{savedNote}
                          </Text>
                          <Text style={styles.noteMeta}>{'2025 10 25 10:25:30  Zhangdaoming'}</Text>
                        </View>
                        <ArrowChevron Icon={ChevronGray} />
                      </View>
                      <TextInput
                        accessibilityLabel="快速输入备注信息"
                        onChangeText={setNote}
                        onSubmitEditing={submitNote}
                        placeholder="快速输入备注信息"
                        placeholderTextColor={colorThemes.light.text.placeholder}
                        returnKeyType="done"
                        style={styles.noteInput}
                        value={note}
                      />
                    </View>

                    <View style={styles.moreSection}>
                      <DividerDashed accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width="100%" height={1} />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ expanded }}
                        onPress={() => setExpanded((value) => !value)}
                        style={({ pressed }) => [styles.moreRow, pressed && styles.pressed]}
                      >
                        <Text style={styles.moreLabel}>更多基础信息</Text>
                        <View style={styles.moreAction}>
                          <Text style={styles.moreActionText}>{expanded ? '收起' : '查看'}</Text>
                          <ArrowChevron expanded={expanded} Icon={ChevronGray5} />
                        </View>
                      </Pressable>
                    </View>
                    {expanded && (
                      <View style={styles.extraInfo}>
                        <Text style={styles.extraInfoText}>设备型号　KONE-MonoSpace 700</Text>
                        <Text style={styles.extraInfoText}>最近巡检　2025-10-25</Text>
                        <Text style={styles.extraInfoText}>维保单位　通力电梯有限公司</Text>
                      </View>
                    )}
                  </View>

          </View>
          <View onLayout={measurePage(1)} style={{ width: cardWidth }}>
            <IotModuleCard />
          </View>
        </ScrollView>
      </Animated.View>

      <View accessibilityLabel={`第 ${page + 1} 页，共 2 页`} style={styles.pagination}>
        {[0, 1].map((index) => (
          <Pressable
            accessibilityLabel={`切换到第 ${index + 1} 页`}
            accessibilityRole="button"
            hitSlop={8}
            key={index}
            onPress={() => pagerRef.current?.scrollTo({ animated: true, x: index * pageStride })}
          >
            <View style={index === page ? styles.pageActive : styles.pageDot} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/**
 * 实时数据卡片（Figma `电梯实时数据卡片`）：69×80、`Light/Background/Blue` 底、圆角 4，
 * 内容整体居中。`innerHeight` / `gap` 取自各卡片内部 Frame 的高度与间距。
 */
function StatusTile({
  children,
  gap = 0,
  innerHeight,
  label,
  width,
}: React.PropsWithChildren<{ gap?: number; innerHeight: number; label: string; width: number }>) {
  return (
    <View accessible accessibilityLabel={label} style={[styles.statusTile, { width }]}>
      <View style={[styles.statusInner, { height: innerHeight, gap }]}>{children}</View>
    </View>
  );
}

/** 带小号单位的数值（如 `2.4m/s`、`60%`）。字号与行高由调用方的 `valueStyle` 决定。 */
function ValueWithUnit({ unit, value, valueStyle }: { unit?: string; value: string; valueStyle: object }) {
  return (
    <Text style={valueStyle}>
      {value}
      {unit ? <Text style={styles.valueUnit}>{unit}</Text> : null}
    </Text>
  );
}

function SensorTile({ item, width }: { item: SensorValue; width: number }) {
  return (
    <View accessible accessibilityLabel={`${item.label} ${item.value}${item.unit ?? ''}`} style={[styles.sensorTile, { width }]}>
      <Text numberOfLines={1} style={styles.sensorLabel}>{item.label}</Text>
      <ValueWithUnit unit={item.unit} value={item.value} valueStyle={styles.sensorValue} />
    </View>
  );
}

function SensorGroup({ data, title, tileWidth }: { data: readonly SensorValue[]; title: string; tileWidth: number }) {
  return (
    <>
      <Text accessibilityRole="header" style={styles.panelHeading}>{title}</Text>
      <View style={styles.tileGrid}>
        {data.map((item) => <SensorTile item={item} key={item.label} width={tileWidth} />)}
      </View>
    </>
  );
}

function RealtimePanel() {
  const [innerWidth, setInnerWidth] = useState(311);
  const tileWidth = Math.max(60, (innerWidth - 36) / 4);
  const handleLayout = (event: LayoutChangeEvent) => setInnerWidth(event.nativeEvent.layout.width - 32);

  return (
    <View onLayout={handleLayout} style={styles.detailPanel}>
      <Text accessibilityRole="header" style={styles.panelHeading}>实时状态数据</Text>
      <View style={styles.tileGrid}>
        <StatusTile innerHeight={66} label="当前楼层，上行，1层，楼层序号5" width={tileWidth}>
          <Text numberOfLines={1} style={styles.statusLabel}>当前楼层</Text>
          <View style={styles.floorRow}>
            <ArrowUp accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={25} height={23} />
            <View style={styles.floorValueBox}><Text style={styles.floorValue}>1</Text></View>
          </View>
          <Text style={styles.floorIndex}>[5]</Text>
        </StatusTile>
        <StatusTile innerHeight={64} label="梯门状态，已关门" width={tileWidth}>
          <Text numberOfLines={1} style={styles.statusLabel}>梯门状态</Text>
          <ElevatorDoor accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={32} height={32} />
          <Text style={styles.statusCaption}>已关门</Text>
        </StatusTile>
        <StatusTile gap={8} innerHeight={57} label="门区状态，在门区" width={tileWidth}>
          <Text numberOfLines={1} style={styles.statusLabel}>门区状态</Text>
          <Text style={styles.statusDoorZone}>在门区</Text>
        </StatusTile>
        <StatusTile innerHeight={63} label="运行速度，2.4米每秒" width={tileWidth}>
          <Text numberOfLines={1} style={styles.statusLabel}>运行速度</Text>
          <Dashboard accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={28} height={28} />
          <ValueWithUnit unit="m/s" value="2.4" valueStyle={styles.statusSpeedValue} />
        </StatusTile>
        <StatusTile innerHeight={64} label="服务模式，正常" width={tileWidth}>
          <Text numberOfLines={1} style={styles.statusLabel}>服务模式</Text>
          <Check accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={32} height={32} />
          <Text style={styles.statusCaption}>正常</Text>
        </StatusTile>
        <StatusTile gap={8} innerHeight={57} label="实时载重，百分之60" width={tileWidth}>
          <Text numberOfLines={1} style={styles.statusLabel}>实时载重</Text>
          <ValueWithUnit unit="%" value="60" valueStyle={styles.statusLargeValue} />
        </StatusTile>
        <StatusTile gap={8} innerHeight={57} label="上次内呼，125秒前" width={tileWidth}>
          <Text numberOfLines={1} style={styles.statusLabel}>上次内呼</Text>
          <ValueWithUnit unit="S前" value="125" valueStyle={styles.statusLargeValue} />
        </StatusTile>
        <StatusTile gap={8} innerHeight={57} label="上次外呼，暂无" width={tileWidth}>
          <Text numberOfLines={1} style={styles.statusLabel}>上次外呼</Text>
          <Text style={styles.statusEmptyValue}>暂无</Text>
        </StatusTile>
      </View>
      <SensorGroup data={doorASensors} tileWidth={tileWidth} title="轿门A传感器数据" />
      <SensorGroup data={doorBSensors} tileWidth={tileWidth} title="轿门B传感器数据" />
      <SensorGroup data={machineRoomSensors} tileWidth={tileWidth} title="机房传感器数据" />
    </View>
  );
}

function TrendPanel() {
  const values = [62, 72, 68, 91, 85, 88, 96];
  return (
    <View style={styles.detailPanel}>
      <Text accessibilityRole="header" style={styles.panelHeading}>近 7 日日在线率</Text>
      <View style={styles.chart}>
        {values.map((value, index) => (
          <View key={`${index}-${value}`} style={styles.chartColumn}>
            <Text style={styles.chartValue}>{value}%</Text>
            <View style={[styles.chartBar, { height: value }]} />
            <Text style={styles.chartLabel}>{index + 1}日</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function SummaryPanel() {
  const summaries = [
    ['累计运行', '286h'],
    ['运行次数', '1842'],
    ['平均载重', '43%'],
    ['健康评分', '88分'],
  ];
  return (
    <View style={styles.detailPanel}>
      <Text accessibilityRole="header" style={styles.panelHeading}>本月设备统计</Text>
      <View style={styles.summaryGrid}>
        {summaries.map(([label, value]) => (
          <View key={label} style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>{label}</Text>
            <Text style={styles.summaryValue}>{value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function DetailContent({ tab }: { tab: DetailTab }) {
  if (tab === 'trend') return <TrendPanel />;
  if (tab === 'summary') return <SummaryPanel />;
  if (tab === 'events') return <DeviceEventsPanel />;
  return <RealtimePanel />;
}

/** Full device-details screen from Figma node 18039:23638. */
export function DeviceDetailsView({ backButtonRef, onBack }: DeviceDetailsViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('realtime');
  // 版本选择在开发预览自动刷新后保持（见 `devPersist.ts`），发布构建里默认「当前版本」。
  const [version, setVersion] = useState<DetailsVersion>(() => {
    if (!SHOW_EXPLORATIONS) return 'current';
    const stored = readDevState<string>('detailsVersion', 'current');
    return versionOptions.some((option) => option.value === stored) ? (stored as DetailsVersion) : 'current';
  });
  useEffect(() => writeDevState('detailsVersion', version), [version]);
  // 「设备事件」子页：由 V1 的「所有事件」进入，返回设备详情。同样在开发预览刷新后保持。
  const [showAllEvents, setShowAllEvents] = useState(() => SHOW_EXPLORATIONS && readDevState<boolean>('showAllEvents', false));
  useEffect(() => writeDevState('showAllEvents', showAllEvents), [showAllEvents]);

  if (showAllEvents) {
    return <DeviceEventsView onBack={() => setShowAllEvents(false)} />;
  }


  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colorThemes.light.background.container} />
      <NavBar
        backAccessibilityLabel="选择设备详情返回页面"
        backButtonRef={backButtonRef}
        onBack={onBack}
        title="设备详情"
      />

      {/* 页面根部捕获触摸，供图表气泡等「点空白处关闭」使用。 */}
      <PressAnywhereRoot style={styles.body}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          <DeviceOverview />
          {version === 'current' || version === 'v3' ? (
            <>
              <ScrollView
                accessibilityRole="tablist"
                contentContainerStyle={styles.tabs}
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                {(version === 'v3' ? v3Tabs : tabs).map((tab) => {
                  const selected = tab.id === activeTab;
                  return (
                    <Pressable
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      key={tab.id}
                      onPress={() => setActiveTab(tab.id)}
                      style={({ pressed }) => [styles.tab, selected && styles.activeTab, pressed && styles.pressed]}
                    >
                      <Text style={[styles.tabText, selected && styles.activeTabText]}>{tab.label}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View style={styles.panelWrap}><DetailContent tab={activeTab} /></View>
            </>
          ) : (
            // V1：三张卡片纵向排列，间距沿用 AI 故障分析页的卡片间距；V2 把后两张合成一张页签卡片。
            <View style={styles.cardStack}>
              <LatestDeviceEventsCard onOpenAllEvents={() => setShowAllEvents(true)} />
              {version === 'v2' ? (
                <DeviceDataTabsCard />
              ) : (
                <>
                  <RealtimeDataPanel compact showTitleAccent={false} />
                  <DeviceStatisticsCard />
                </>
              )}
            </View>
          )}
        </ScrollView>
        {/* 原型探索用的版本切换器：悬浮在内容区右侧，默认收起。 */}
        {SHOW_EXPLORATIONS ? (
          <SideVersionSwitcher onChange={setVersion} options={versionOptions} value={version} />
        ) : null}
      </PressAnywhereRoot>
    </SafeAreaView>
  );
}

const colors = colorThemes.light;

/** 概览卡片的页边距与卡片之间的间距。 */
const PAGE_MARGIN = 16;
const PAGE_GAP = 16;

/**
 * My Device View 设备详情页自有的灰阶，共享设计系统的 `text` 语义族里没有对应取值，
 * 在页面侧按 Figma 变量名登记，不混进共享 token。
 */
const GRAY_6 = '#717A80'; // Light/Gray/Gray-6，实时数据卡片的标签
const GRAY_3 = '#262E33'; // Light/Gray/Gray-3，楼层序号 `[5]`
const GRAY_1 = '#11161A'; // Light/Gray/Gray-1，数值与状态文案、分页指示
const GRAY_12 = '#F8F8F8'; // Light/Gray/Gray-12，健康报告卡片上的文字
const GRAY_450 = '#ABADB2'; // Color/grey/450，备注的时间与操作人
const IOT_GREEN_BACKGROUND = '#E8FBF1'; // Light/Background/Green，物联卡行底色

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background.container },
  /** 内容区：版本切换器以它为参照悬浮，不盖住导航栏。 */
  body: { flex: 1 },
  scroll: { flex: 1, backgroundColor: colors.background.page },
  scrollContent: { paddingBottom: 24 },
  /** Figma `15390:18658`：16 内边距，标题行、卡片、分页之间各隔 8。 */
  overviewSection: { padding: 16, gap: 8 },
  deviceTitleRow: { height: 24, flexDirection: 'row', alignItems: 'center', gap: 6 },
  deviceTitle: { maxWidth: 170, color: colors.text.primary, ...typographyTokens.title16Medium },
  /** Figma `24/7`：外层 2 内边距，内部 12 高、左右 2 内边距、圆角 1，8/12 Medium 白字。 */
  alwaysBadge: { height: 12, margin: 2, justifyContent: 'center', paddingHorizontal: 2, borderRadius: 1, backgroundColor: colors.brand.default },
  alwaysText: { color: colors.background.container, fontFamily: 'PingFang SC', fontSize: 8, lineHeight: 12, fontWeight: '500', textAlign: 'center' },
  /** 概览区左右各 16 内边距；滑动区向两侧各撑出 16，铺满整屏宽度，卡片滑到屏幕边缘才被裁切。 */
  pager: { marginHorizontal: -PAGE_MARGIN },
  pagerContent: { alignItems: 'flex-start', gap: PAGE_GAP, paddingHorizontal: PAGE_MARGIN },
  /** Figma `云管家在线`：白底圆角 12，下内边距 16，区块之间隔 16。 */
  iotCard: { gap: 16, paddingBottom: 16, borderRadius: 12, backgroundColor: colors.background.container },
  iotTop: { paddingTop: 16, paddingHorizontal: 16 },
  /** `Light/Background/Green` 底、圆角 10、12 内边距；图标与文字之间隔 12。 */
  iotSim: { gap: 12, padding: 12, borderRadius: 10, backgroundColor: IOT_GREEN_BACKGROUND },
  iotSimBody: { gap: 4 },
  iotSimTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iotSimTitle: { color: GRAY_3, fontFamily: 'PingFang SC', fontSize: 13, lineHeight: 18, fontWeight: '400' },
  iotSimStatus: { color: colors.success.default, ...typographyTokens.footer10Semibold, lineHeight: 12 },
  iotModuleRow: { height: 42, marginHorizontal: 16, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 8, backgroundColor: colors.brand.light },
  iotModuleText: { color: GRAY_1, fontFamily: 'PingFang SC', fontSize: 13, lineHeight: 18, fontWeight: '400' },
  iotModuleName: { fontWeight: '500' },
  iotModuleSn: { width: 106 },
  iotModuleVersion: { width: 50 },
  iotModuleStatus: { flex: 1, color: colors.success.default, textAlign: 'right', fontFamily: 'PingFang SC', fontSize: 13, lineHeight: 18, fontWeight: '500' },
  iotFooter: { gap: 16, marginHorizontal: 16 },
  iotExpand: { height: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  iotExpandText: { color: colors.text.brand, ...typographyTokens.body14Medium },
  /** 卡片内的几个区块（基础信息、健康报告、备注、更多信息）之间各隔 16。 */
  infoCard: { gap: 16, padding: 16, borderRadius: 12, backgroundColor: colors.background.container },
  basicInfo: { gap: 8 },
  infoLine: { height: 20, flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoText: { flex: 1, color: colors.text.secondary, ...typographyTokens.body14Regular, lineHeight: 20 },
  /** Figma `15390:18673`：108 高、圆角 10；文字按设计稿坐标绝对定位。 */
  reportCard: { height: 108, overflow: 'hidden', borderRadius: 10, backgroundColor: colors.brand.hover },
  reportTitle: { position: 'absolute', left: 16, top: 16, width: 203, color: colors.background.container, ...typographyTokens.body14Medium, lineHeight: 20 },
  reportTip: { position: 'absolute', left: 16, top: 38, color: colors.background.container, opacity: 0.8, ...typographyTokens.footer10Regular, lineHeight: 12 },
  reportLinkBox: { position: 'absolute', right: 20, top: 40, width: 80, height: 28 },
  reportLink: { position: 'absolute', left: 10, top: 3, color: colors.background.container, ...typographyTokens.body14Medium },
  reportLinkChevron: { position: 'absolute', left: 68, top: 6 },
  /** 分数框 53 宽、16 间距后是「状态」，与设计稿 x=85 对齐。 */
  reportScoreRow: { position: 'absolute', left: 16, top: 60, height: 32, flexDirection: 'row', alignItems: 'flex-end', gap: 16 },
  reportScore: { width: 53, color: GRAY_12, fontFamily: 'PingFang SC', fontSize: 32, lineHeight: 32, fontWeight: '500' },
  reportScoreUnit: { fontSize: 14, lineHeight: 20 },
  reportStatus: { color: GRAY_12, ...typographyTokens.body14Medium, lineHeight: 20 },
  reportStatusStrong: { fontWeight: '600' },
  noteArea: { gap: 8 },
  noteRow: { flexDirection: 'row', alignItems: 'center' },
  noteCopy: { minWidth: 0, flex: 1 },
  noteText: { color: colors.text.secondary, ...typographyTokens.body14Regular },
  noteLabel: { fontWeight: '500' },
  noteMeta: { color: GRAY_450, ...typographyTokens.footer10Regular },
  noteInput: { height: 34, paddingHorizontal: 8, paddingVertical: 0, borderRadius: 6, color: colors.text.primary, backgroundColor: colors.background.component, ...typographyTokens.body14Regular },
  /** 虚线与「更多基础信息」行之间隔 16。 */
  moreSection: { gap: 16 },
  moreRow: { height: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  moreLabel: { color: colors.text.secondary, fontFamily: 'PingFang SC', fontSize: 13, fontWeight: '400' },
  moreAction: { height: 18, flexDirection: 'row', alignItems: 'center', gap: 4 },
  moreActionText: { color: colors.deviceEvents.rangeInactiveText, fontFamily: 'PingFang SC', fontSize: 13, lineHeight: 22, fontWeight: '400' },
  chevronBox: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  chevronRight: { transform: [{ rotate: '-90deg' }] },
  extraInfo: { gap: 5, padding: 10, borderRadius: 6, backgroundColor: colors.background.component },
  extraInfoText: { color: colors.text.secondary, ...typographyTokens.footer12Regular },
  /** Figma `Pagination`：22 高，当前页 20×6 药丸，其余 6×6 圆点（`#11161A` 55%）。 */
  pagination: { height: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  pageActive: { width: 20, height: 6, borderRadius: 6, backgroundColor: GRAY_1 },
  pageDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: GRAY_1, opacity: 0.55 },
  tabs: { paddingHorizontal: 16, paddingVertical: 8, alignItems: 'center' },
  tab: { height: 40, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  activeTab: { backgroundColor: colors.brand.light },
  tabText: { color: colors.text.primary, ...typographyTokens.title16Semibold, fontWeight: '400' },
  activeTabText: { color: colors.text.brand, fontWeight: '600' },
  panelWrap: { paddingHorizontal: 16 },
  /** 两列等分并撑满卡片内容宽度（默认的 47% 宽度右侧留不齐）。 */
  cardStack: { gap: componentTokens.dataPanel.cardGap, paddingHorizontal: 16 },
  /** Figma `15390:18719`：16 内边距，标题、各行卡片之间统一隔 16。 */
  detailPanel: { gap: 16, padding: 16, borderRadius: 12, backgroundColor: colors.background.container },
  panelHeading: { color: colors.text.primary, ...typographyTokens.title16Semibold },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 16 },
  statusTile: { height: 80, alignItems: 'center', justifyContent: 'center', borderRadius: 4, backgroundColor: colors.brand.light },
  statusInner: { width: '100%', alignItems: 'center' },
  statusLabel: { color: GRAY_6, fontFamily: 'PingFang SC', fontSize: 12, lineHeight: 16, fontWeight: '400' },
  floorRow: { flexDirection: 'row', alignItems: 'center' },
  floorValueBox: { width: 25, height: 30, justifyContent: 'center' },
  floorValue: { color: colors.text.brand, ...typographyTokens.title24Semibold, lineHeight: 30 },
  floorIndex: { color: GRAY_3, ...typographyTokens.paragraph13Semibold },
  statusCaption: { color: GRAY_1, fontFamily: 'PingFang SC', fontSize: 12, lineHeight: 16, fontWeight: '500' },
  statusDoorZone: { height: 27, color: GRAY_1, fontFamily: 'PingFang SC', fontSize: 14, lineHeight: 27, fontWeight: '500' },
  statusSpeedValue: { height: 19, color: GRAY_1, textAlign: 'center', fontFamily: 'PingFang SC', fontSize: 12, lineHeight: 19, fontWeight: '600' },
  statusLargeValue: { height: 27, color: GRAY_1, textAlign: 'center', fontFamily: 'PingFang SC', fontSize: 18, lineHeight: 27, fontWeight: '600' },
  statusEmptyValue: { height: 27, color: GRAY_1, textAlign: 'center', fontFamily: 'PingFang SC', fontSize: 10, lineHeight: 27, fontWeight: '600' },
  valueUnit: { fontSize: 10, lineHeight: 16 },
  /** Figma 传感器卡片：80 高、12 内边距，标签 12/20 与数值 18/26 之间隔 10（渲染图实测，标注为 12），整体居中。 */
  sensorTile: { height: 80, paddingHorizontal: 4, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 4, backgroundColor: colors.brand.light },
  sensorLabel: { color: GRAY_6, textAlign: 'center', fontFamily: 'PingFang SC', fontSize: 12, lineHeight: 20, fontWeight: '400' },
  sensorValue: { color: colors.text.brand, textAlign: 'center', fontFamily: 'PingFang SC', fontSize: 18, lineHeight: 26, fontWeight: '600' },
  chart: { height: 176, paddingTop: 8, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  chartColumn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  chartBar: { width: 18, minHeight: 12, borderRadius: 5, backgroundColor: colors.brand.hover },
  chartValue: { marginBottom: 4, color: colors.text.brand, ...typographyTokens.footer10Semibold },
  chartLabel: { marginTop: 5, color: colors.text.secondary, ...typographyTokens.footer10Semibold },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  summaryCard: { width: '47%', minHeight: 92, padding: 12, justifyContent: 'space-between', borderRadius: 8, backgroundColor: colors.brand.light },
  summaryLabel: { color: colors.text.secondary, ...typographyTokens.body14Regular },
  summaryValue: { color: colors.text.brand, ...typographyTokens.title24Semibold },
  pressed: { opacity: 0.72 },
});
