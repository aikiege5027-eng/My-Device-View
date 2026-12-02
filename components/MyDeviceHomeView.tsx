import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Mask, Path, Rect, Stop } from 'react-native-svg';

import HomeChevronDownBrand from '../assets/home-chevron-down-brand.svg';
import HomeChevronRight from '../assets/home-chevron-right.svg';
import HomeChevronRightSuccess from '../assets/home-chevron-right-success.svg';
import HomeContractChevron from '../assets/home-contract-chevron.svg';
import HomeContractSwap from '../assets/home-contract-swap.svg';
import HomeInfo from '../assets/home-info.svg';
import HomeNotification from '../assets/home-notification.svg';
import HomeProtocolWedge from '../assets/home-protocol-wedge.svg';
import HomeSearch from '../assets/home-search.svg';
import HomeStar from '../assets/home-star.svg';
import HomeStarFilled from '../assets/home-star-filled.svg';
import {
  BottomSheet,
  FilterBar,
  Link,
  Picker,
  NavBar,
  colorThemes,
  componentTokens,
  typographyTokens,
  type PickerColumns,
} from '@kone/mobile-design-system';
import { BottomTabBar, type BottomTabId } from './BottomTabBar';
import { readDevState, writeDevState } from './devPersist';
import { DeviceFilterDrawer } from './DeviceFilterDrawer';
import { DeviceFilterResultsView } from './DeviceFilterResultsView';
import {
  devicePool,
  matchesDeviceFilters,
  toggleFilterOption,
  type DeviceFilterGroupId,
  type DeviceFilterSelection,
} from './deviceFilter';
import { DeviceStatusBlock, DeviceTile, describeDevice, type DeviceStatusInfo } from './deviceStatusParts';
import { OrganizationScopeRow } from './OrganizationScopeRow';
import { PreviewStatusBar, useMobileChromeInsets } from './mobileChrome';
import { SideVersionSwitcher } from './SideVersionSwitcher';
import type { ProjectDetailsProject } from './ProjectDetailsView';

const colors = colorThemes.light;

type MyDeviceHomeViewProps = {
  onBack: () => void;
  onOpenProjectDetails: (project: ProjectDetailsProject) => void;
  onSelectTab?: Partial<Record<BottomTabId, () => void>>;
};

type ProjectSortId = 'default' | 'score-desc' | 'score-asc' | 'status-priority';
type ProjectSortStatus = 'healthy' | 'unrated';

type ProjectDevice = DeviceStatusInfo & {
  id: string;
  title: string;
};
type ProjectCardData = ProjectDetailsProject & {
  cloudDeviceCount: number;
  defaultOrder: number;
  devices: readonly ProjectDevice[];
  healthScore: number | null;
  isFavorite: boolean;
  hasNotification: boolean;
  status: ProjectSortStatus;
};

type ProjectCardProps = {
  onOpenProjectDetails: (project: ProjectDetailsProject) => void;
  project: ProjectCardData;
};

/**
 * 项目排序筛选条。最新设计稿（Figma `17715:16240`）的项目页签与卡片之间没有这一行，
 * 因此默认隐藏；排序逻辑与选择面板保留，把开关改为 true 即可恢复。
 */
const SHOW_PROJECT_SORT_FILTER = false;
const DEFAULT_PROJECT_SORT: ProjectSortId = 'default';
const PROJECT_SORT_COLUMN_ID = 'projectSort';

const projectSortOptions: readonly { id: ProjectSortId; label: string }[] = [
  { id: 'default', label: '默认排序' },
  { id: 'score-desc', label: '健康分：高 → 低' },
  { id: 'score-asc', label: '健康分：低 → 高' },
  { id: 'status-priority', label: '状态优先' },
];

const projectSortColumns: PickerColumns<ProjectSortId> = [
  {
    accessibilityLabel: '项目排序方式',
    id: PROJECT_SORT_COLUMN_ID,
    options: projectSortOptions.map(({ id, label }) => ({ id, label, value: id })),
  },
];

function projectSortLabelOf(sort: ProjectSortId) {
  return projectSortOptions.find((option) => option.id === sort)?.label ?? '默认排序';
}

/** 展开后的设备列表示例，取自 Figma `12709:13437`（My Device View · list 展开）。 */
const sampleDevices: readonly ProjectDevice[] = [
  { allDay: true, cloudConnected: true, connection: 'online', healthLevel: 'attention', healthScore: 82, id: 'd1', kind: 'elevator', title: '30448741 | L6 A座西侧临时加装A...' },
  { allDay: false, cloudConnected: true, connection: 'online', healthLevel: 'healthy', healthScore: 92, id: 'd2', kind: 'elevator', title: '30448741 | L6 A座西侧临时加装A' },
  { abnormalDays: 8, allDay: true, cloudConnected: true, connection: 'disconnected', healthLevel: 'healthy', healthScore: 92, id: 'd3', kind: 'elevator', title: '30447562 | L6 A座观光梯' },
  { abnormalDays: 8, allDay: true, cloudConnected: true, connection: 'offline', id: 'd4', kind: 'escalator', title: '30447562 | L6 A座观光梯' },
  { allDay: true, cloudConnected: false, id: 'd5', kind: 'elevator', title: '30447562 | L6 A座观光梯' },
  { allDay: false, cloudConnected: false, id: 'd6', kind: 'elevator', title: '30447562 | L6 A座观光梯' },
];

const projects: readonly ProjectCardData[] = [
  {
    address: '苏州工业园区星湖街218号苏州工业园区星号',
    cloudDeviceCount: 13,
    defaultOrder: 0,
    devices: sampleDevices,
    healthScore: 98,
    id: 'bio-nano-park-featured',
    isFavorite: true,
    hasNotification: true,
    name: '生物纳米科技园二期',
    status: 'healthy',
  },
  {
    address: '苏州工业园区星湖街218号苏州工业园区星号',
    cloudDeviceCount: 13,
    defaultOrder: 1,
    devices: sampleDevices,
    healthScore: null,
    id: 'bio-nano-park-standard',
    isFavorite: false,
    hasNotification: false,
    name: '生物纳米科技园二期',
    status: 'unrated',
  },
];

type PersonaId = 'branch' | 'office' | 'supervisor';
/** 一个人物看到的数据范围：组织名、总览与合同指标、项目页签及项目列表。 */
type PersonaData = {
  abnormal: string;
  cloudAgreement: string;
  contractExpiring: string;
  contractValid: string;
  customerOwned: string;
  /** 筛选范围内的设备数：取演示设备库的前 N 台，层级越低越少。 */
  deviceScopeSize: number;
  focusProjectCount: number;
  id: PersonaId;
  koneOwned: string;
  label: string;
  online: string;
  onlineRate: number;
  projects: readonly ProjectCardData[];
  regionCount: number;
  registered: string;
  registrationRate: number;
  /** 组织行显示的数据范围，按组织层级用「-」连接，层级越低路径越长。 */
  scopeName: string;
  total: string;
  unregistered: string;
};
/**
 * 三个人物的演示数据。数据范围名称是真实的组织路径；「分公司管理层」沿用页面原有数值，
 * 「办事处管理层」「主管」的数值是按层级逐级缩小的占位数据，待有真实口径后替换。
 */
const branchPersona: PersonaData = {
  abnormal: '170',
  cloudAgreement: '888',
  contractExpiring: '12,238',
  contractValid: '10,238',
  customerOwned: '170',
  deviceScopeSize: 120,
  focusProjectCount: 8,
  id: 'branch',
  koneOwned: '68',
  label: '分公司管理层',
  online: '1,168',
  onlineRate: 95,
  projects,
  regionCount: 5,
  registered: '32,238',
  registrationRate: 95,
  scopeName: '通力-中东区域-苏州分公司',
  total: '10,888',
  unregistered: '888',
};
const personas: readonly PersonaData[] = [
  branchPersona,
  {
    abnormal: '36',
    cloudAgreement: '312',
    contractExpiring: '518',
    contractValid: '2,156',
    customerOwned: '37',
    deviceScopeSize: 56,
    focusProjectCount: 3,
    id: 'office',
    koneOwned: '21',
    label: '办事处管理层',
    online: '428',
    onlineRate: 91,
    projects: projects.slice(0, 1),
    regionCount: 2,
    registered: '1,486',
    registrationRate: 93,
    scopeName: '通力-中东区域-苏州分公司-苏州',
    total: '2,368',
    unregistered: '126',
  },
  {
    abnormal: '9',
    cloudAgreement: '67',
    contractExpiring: '85',
    contractValid: '402',
    customerOwned: '11',
    deviceScopeSize: 20,
    focusProjectCount: 1,
    id: 'supervisor',
    koneOwned: '6',
    label: '主管',
    online: '96',
    onlineRate: 88,
    projects: projects.slice(1),
    regionCount: 1,
    registered: '268',
    registrationRate: 90,
    scopeName: '通力-中东区域-苏州分公司-苏州-何海际',
    total: '436',
    unregistered: '24',
  },
];
/** 模拟设备列表刷新的时长。 */
const DEVICE_REFRESH_MS = 1000;
const DEFAULT_PERSONA: PersonaId = 'branch';
const personaOptions = personas.map(({ id, label }) => ({ label, value: id }));
const projectStatusPriority: Record<ProjectSortStatus, number> = {
  unrated: 0,
  healthy: 1,
};

type HeroBackgroundProps = {
  height: number;
  startY?: number;
};

const FIGMA_CANVAS_WIDTH = 375;
const FIGMA_HERO_HEIGHT = 294;
/** 导航栏高度取 NavBar 组件的 48（Figma `NavBar 导航栏 - H5`），英雄区背景据此计算。 */
const FIGMA_NAVBAR_HEIGHT = componentTokens.navBar.height;

function HeroBackground({ height, startY = 0 }: HeroBackgroundProps) {
  if (height <= 0) return null;

  return (
    <View pointerEvents="none" style={[styles.heroBackground, { height }]}>
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox={`0 ${startY} ${FIGMA_CANVAS_WIDTH} ${height}`}
        width="100%"
      >
        <Defs>
          <LinearGradient gradientUnits="userSpaceOnUse" id="homeHeroColor" x1="375" x2="0" y1="0" y2="294">
            <Stop offset="0" stopColor={colors.home.heroGreen} />
            <Stop offset="0.68" stopColor={colors.home.heroGreen} />
            <Stop offset="0.93" stopColor={colors.home.heroPink} />
          </LinearGradient>
          <LinearGradient gradientUnits="userSpaceOnUse" id="homeHeroFade" x1="0" x2="0" y1="0" y2="294">
            <Stop offset="0" stopColor={colors.background.container} stopOpacity="1" />
            <Stop offset="1" stopColor={colors.background.container} stopOpacity="0" />
          </LinearGradient>
          <Mask height="294" id="homeHeroMask" maskUnits="userSpaceOnUse" width="375" x="0" y="0">
            <Rect fill="url(#homeHeroFade)" height="294" width="375" x="0" y="0" />
          </Mask>
        </Defs>
        <Rect fill="url(#homeHeroColor)" height="294" mask="url(#homeHeroMask)" width="375" x="0" y="0" />
      </Svg>
    </View>
  );
}

function ProtocolTabsBackground() {
  return (
    <View pointerEvents="none" style={styles.protocolTabsBackground}>
      <Svg height="100%" preserveAspectRatio="none" viewBox="0 0 311 38" width="100%">
        <Defs>
          <LinearGradient gradientUnits="userSpaceOnUse" id="protocolTabsGradient" x1="155.5" x2="155.5" y1="0" y2="38">
            <Stop offset="0" stopColor={colors.home.contractHeaderBackground} />
            <Stop offset="1" stopColor={colors.brand.light} />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#protocolTabsGradient)" height="38" width="311" />
      </Svg>
    </View>
  );
}

function InfoIcon() {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <HomeInfo height={12} width={12} />
    </View>
  );
}

/**
 * 环形进度。轨道几何取自 Figma 原图（圆心 32,32、半径 28，约 292° 的开口环），
 * 进度按原图 95% 对应的 271° 线性换算，所以 95% 时与设计稿一致。
 */
const GAUGE = { cx: 32, cy: 32, height: 59.1879, r: 28, width: 64 };
const GAUGE_TRACK_PATH = 'M16.2998 55.1875C8.87712 50.1518 4 41.6455 4 32C4 16.536 16.536 4 32 4C47.464 4 60 16.536 60 32C60 41.6455 55.1229 50.1518 47.7002 55.1875';
const GAUGE_START_RAD = Math.atan2(55.1875 - GAUGE.cy, 16.2998 - GAUGE.cx);
const GAUGE_TRACK_SWEEP_DEG = 291.8;
const GAUGE_DEG_PER_PERCENT = 271 / 95;

function RateGauge({ color, percent }: { color: string; percent: number }) {
  const sweepDeg = Math.min(GAUGE_TRACK_SWEEP_DEG, Math.max(0, percent) * GAUGE_DEG_PER_PERCENT);
  const endRad = GAUGE_START_RAD + (sweepDeg * Math.PI) / 180;
  const point = (rad: number) => [GAUGE.cx + GAUGE.r * Math.cos(rad), GAUGE.cy + GAUGE.r * Math.sin(rad)];
  const [startX, startY] = point(GAUGE_START_RAD);
  const [endX, endY] = point(endRad);
  const progressPath = `M${startX} ${startY}A${GAUGE.r} ${GAUGE.r} 0 ${sweepDeg > 180 ? 1 : 0} 1 ${endX} ${endY}`;

  return (
    <Svg height={GAUGE.height} viewBox={`0 0 ${GAUGE.width} ${GAUGE.height}`} width={GAUGE.width}>
      <Path d={GAUGE_TRACK_PATH} fill="none" stroke={colors.background.component} strokeLinecap="round" strokeWidth={8} />
      {sweepDeg > 0 ? (
        <Path d={progressPath} fill="none" stroke={color} strokeLinecap="round" strokeWidth={4} />
      ) : null}
      {sweepDeg > 0 ? <Circle cx={endX} cy={endY} fill={colors.background.container} r={4.5} stroke={color} strokeWidth={2} /> : null}
    </Svg>
  );
}

function RateMetric({
  color,
  label,
  percent,
}: {
  color: string;
  label: string;
  percent: number;
}) {
  return (
    <View style={styles.rateMetric}>
      <View style={styles.rateGraphic}>
        <RateGauge color={color} percent={percent} />
        <Text style={styles.rateValue}>{percent}<Text style={styles.rateUnit}>%</Text></Text>
      </View>
      <View style={styles.labelWithInfo}>
        <Text style={styles.metricLabel}>{label}</Text>
        <InfoIcon />
      </View>
    </View>
  );
}

function ValueLink({ value }: { value: string }) {
  return (
    <View style={styles.valueLink}>
      <Text style={styles.metricValue}>{value}</Text>
      <HomeChevronRight accessibilityElementsHidden height={12} importantForAccessibility="no-hide-descendants" width={12} />
    </View>
  );
}

function DeviceCard({ device }: { device: ProjectDevice }) {
  return (
    <View accessible accessibilityLabel={describeDevice(device.title, device)} style={styles.deviceCard}>
      <DeviceTile kind={device.kind} />
      <View style={styles.deviceBody}>
        <Text numberOfLines={1} style={styles.deviceTitle}>{device.title}</Text>
        <DeviceStatusBlock device={device} />
      </View>
    </View>
  );
}

function ProjectCard({ onOpenProjectDetails, project }: ProjectCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
  }, []);
  // 演示用的刷新：没有真实数据源，按下后短暂显示「刷新中」，期间忽略重复点击。
  const refreshDevices = () => {
    if (refreshing) return;
    setRefreshing(true);
    refreshTimer.current = setTimeout(() => setRefreshing(false), DEVICE_REFRESH_MS);
  };
  const hasHealthSummary = project.healthScore !== null;

  return (
    <View style={styles.projectCard}>
      <View style={styles.projectInfo}>
        <View style={styles.projectHeader}>
          <Text numberOfLines={1} style={styles.projectName}>{project.name}</Text>
          {project.isFavorite ? <HomeStarFilled height={18} width={18} /> : <HomeStar height={18} width={18} />}
          {project.hasNotification ? <HomeNotification height={18} width={18} /> : null}
        </View>
        <Text numberOfLines={1} style={styles.projectAddress}>{project.address}</Text>
        {hasHealthSummary ? (
          <View style={styles.healthRow}>
            <Text style={styles.projectScore}>项目健康综合评分：<Text style={styles.projectScoreStrong}>{project.healthScore}</Text> 分</Text>
            <Pressable
              accessibilityHint="进入项目详情"
              accessibilityLabel={`${project.name}，项目状态健康`}
              accessibilityRole="button"
              hitSlop={10}
              onPress={() => onOpenProjectDetails(project)}
              style={styles.healthTag}
            >
              <Text style={styles.healthTagText}>健康</Text>
              <HomeChevronRightSuccess
                accessibilityElementsHidden
                height={14}
                importantForAccessibility="no-hide-descendants"
                width={14}
              />
            </Pressable>
          </View>
        ) : null}
      </View>
      <View style={styles.projectDivider} />
      <View style={styles.projectFooter}>
        <View style={styles.projectCounts}>
          <Text style={styles.projectCountLabel}>共计 <Text style={styles.projectCountValue}>88</Text></Text>
          <Text style={styles.projectCountLabel}>直梯 <Text style={styles.projectCountValue}>12</Text></Text>
          <Text style={styles.projectCountLabel}>扶梯 <Text style={styles.projectCountValue}>66</Text></Text>
          <Text style={styles.projectCountLabel}>云设备 <Text style={styles.projectCountValue}>{project.cloudDeviceCount}</Text></Text>
        </View>
        <Pressable
          accessibilityHint={expanded ? '收起项目下的设备列表' : '展开项目下的设备列表'}
          accessibilityLabel={expanded ? `收起${project.name}` : `展开${project.name}`}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          hitSlop={8}
          onPress={() => setExpanded((current) => !current)}
          style={styles.expandAction}
        >
          <Text style={styles.expandText}>{expanded ? '收起' : '展开'}</Text>
          <HomeChevronDownBrand
            accessibilityElementsHidden
            height={16}
            importantForAccessibility="no-hide-descendants"
            style={expanded ? styles.chevronFlipped : undefined}
            width={16}
          />
        </Pressable>
      </View>
      {expanded ? (
        <View style={styles.deviceList}>
          <View style={styles.refreshRow}>
            <Link
              accessibilityHint="刷新项目下的设备列表"
              accessibilityLabel={refreshing ? '正在刷新' : '刷新'}
              accessibilityRole="button"
              onPress={refreshDevices}
              testID={`project-refresh-${project.id}`}
              theme="primary"
            >
              {refreshing ? '刷新中…' : '刷新'}
            </Link>
          </View>
          {project.devices.map((device) => <DeviceCard device={device} key={device.id} />)}
        </View>
      ) : null}
    </View>
  );
}

export function MyDeviceHomeView({ onBack, onOpenProjectDetails, onSelectTab }: MyDeviceHomeViewProps) {
  const { bottomInset, isWebPreview, topInset } = useMobileChromeInsets();
  const [projectSort, setProjectSort] = useState<ProjectSortId>(DEFAULT_PROJECT_SORT);
  const [sortPickerOpen, setSortPickerOpen] = useState(false);
  const [draftProjectSort, setDraftProjectSort] = useState<ProjectSortId>(DEFAULT_PROJECT_SORT);
  // 人物只用来控制 demo 演示的数据范围；开发预览刷新后保持上次选的人物。
  const [personaId, setPersonaId] = useState<PersonaId>(() => readDevState<PersonaId>('homePersona', DEFAULT_PERSONA));
  useEffect(() => {
    writeDevState('homePersona', personaId);
  }, [personaId]);
  const persona = personas.find((item) => item.id === personaId) ?? branchPersona;
  // 设备筛选：抽屉里确定后进入结果页；结果页只在当前人物的数据范围内筛选。
  const [filterSelection, setFilterSelection] = useState<DeviceFilterSelection>({});
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [filterResultsOpen, setFilterResultsOpen] = useState(false);
  const filteredDevices = useMemo(
    () => devicePool.slice(0, persona.deviceScopeSize).filter((device) => matchesDeviceFilters(device, filterSelection)),
    [filterSelection, persona.deviceScopeSize],
  );
  const sortedProjects = useMemo(() => {
    return [...persona.projects].sort((left, right) => {
      let comparison = 0;

      if (projectSort === 'score-desc') {
        comparison = (right.healthScore ?? Number.NEGATIVE_INFINITY)
          - (left.healthScore ?? Number.NEGATIVE_INFINITY);
      } else if (projectSort === 'score-asc') {
        comparison = (left.healthScore ?? Number.NEGATIVE_INFINITY)
          - (right.healthScore ?? Number.NEGATIVE_INFINITY);
      } else if (projectSort === 'status-priority') {
        comparison = projectStatusPriority[left.status]
          - projectStatusPriority[right.status];
      }

      return comparison || left.defaultOrder - right.defaultOrder;
    });
  }, [persona, projectSort]);
  const topChromeHeight = topInset + FIGMA_NAVBAR_HEIGHT;
  const scrollHeroHeight = Math.max(0, FIGMA_HERO_HEIGHT - topChromeHeight);

  const openSortPicker = () => {
    setDraftProjectSort(projectSort);
    setSortPickerOpen(true);
  };
  const closeSortPicker = () => setSortPickerOpen(false);

  return (
    <>
    <View style={[styles.safeArea, filterResultsOpen && styles.hidden]}>
      <StatusBar backgroundColor={colors.home.heroGreen} barStyle="dark-content" />
      <View style={[styles.topChrome, { paddingTop: topInset }]}>
        <HeroBackground height={topChromeHeight} />
        {isWebPreview ? <PreviewStatusBar /> : null}
        <NavBar backAccessibilityLabel="返回工单明细" onBack={onBack} title="设备视界" transparent />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="never"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <HeroBackground height={scrollHeroHeight} startY={topChromeHeight} />
        <View style={styles.searchSection}>
          <View style={styles.searchField}>
            <HomeSearch accessibilityElementsHidden height={24} importantForAccessibility="no-hide-descendants" width={24} />
            <TextInput
              accessibilityLabel="搜索项目、设备或 ICCID"
              placeholder="搜索项目/设备/ICCID"
              placeholderTextColor={colors.text.placeholder}
              style={styles.searchInput}
            />
          </View>
        </View>

        <View style={styles.contentColumn}>
          <View style={styles.overviewGroup}>
            <OrganizationScopeRow name={persona.scopeName} />

            <View style={styles.summaryGroup}>
              <View style={styles.overviewCard}>
          <View style={styles.overviewHeading}>
            <View>
              <Text accessibilityRole="header" style={styles.sectionTitle}>设备总览</Text>
              <Text style={styles.updatedAt}>数据更新于今日4:00</Text>
            </View>
            <View style={styles.overviewActions}>
              <Text style={styles.overviewActionText}>指标详情</Text>
              <View style={styles.verticalDivider} />
              <Pressable
                accessibilityHint="打开设备筛选抽屉"
                accessibilityRole="button"
                hitSlop={10}
                onPress={() => setFilterDrawerOpen(true)}
                testID="device-filter-trigger"
              >
                <Text style={styles.overviewActionText}>筛选</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.overviewMetrics}>
            <View style={styles.totalMetric}>
              <Text style={styles.totalValue}>{persona.total}</Text>
              <View style={styles.labelWithInfo}>
                <Text style={styles.metricLabel}>在保总台量</Text>
                <InfoIcon />
              </View>
            </View>
            <View style={styles.rateMetrics}>
              <RateMetric color={colors.success.default} label="设备注册率" percent={persona.registrationRate} />
              <RateMetric color={colors.brand.default} label="真实在线率" percent={persona.onlineRate} />
            </View>
          </View>
        </View>

        <View style={styles.contractCard}>
          <View style={styles.contractHeader}>
            <View style={styles.contractHeaderSummary}>
              <Text style={styles.contractHeaderLabel}>维保合同有效</Text>
              <Text style={styles.contractHeaderValue}>{persona.contractValid}</Text>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.contractHeaderIcon}>
                <HomeContractChevron height={16} width={16} />
              </View>
            </View>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.contractHeaderIcon}>
              <HomeContractSwap height={16} width={16} />
            </View>
          </View>
          <View style={styles.contractBody}>
            <View style={styles.protocolTabs}>
              <ProtocolTabsBackground />
              <View style={styles.protocolTabActive}>
                <Text style={styles.protocolTabLabel}>有云管家协议</Text>
                <Text style={styles.protocolCount}>{persona.cloudAgreement}</Text>
                <HomeChevronRight accessibilityElementsHidden height={12} importantForAccessibility="no-hide-descendants" width={12} />
              </View>
              <HomeProtocolWedge
                accessibilityElementsHidden
                height={38}
                importantForAccessibility="no-hide-descendants"
                style={styles.protocolWedge}
                width={32}
              />
              <View style={styles.protocolTabInactive}>
                <Text style={styles.protocolTabLabel}>无云管家协议</Text>
              </View>
            </View>
            <View style={styles.registrationRow}>
              <View style={styles.registrationPrimary}>
                <ValueLink value={persona.registered} />
                <Text style={styles.metricLabel}>已注册</Text>
              </View>
              <View style={styles.verticalDividerTall} />
              <View style={styles.registrationMetric}>
                <ValueLink value={persona.online} />
                <Text style={styles.metricLabel}>在线</Text>
              </View>
              <View style={styles.registrationMetric}>
                <ValueLink value={persona.abnormal} />
                <Text style={styles.metricLabel}>异常</Text>
              </View>
            </View>
            <View style={styles.unregisteredRow}>
              <Text style={styles.metricLabel}>未注册　<Text style={styles.protocolCount}>{persona.unregistered}</Text></Text>
              <HomeChevronRight height={12} width={12} />
            </View>
          </View>
        </View>

        <View style={styles.expiringCard}>
          <View>
            <ValueLink value={persona.contractExpiring} />
            <View style={styles.labelWithInfo}>
              <Text style={styles.metricLabel}>合同临期(云管家设备)</Text>
              <InfoIcon />
            </View>
          </View>
          <View style={styles.verticalDividerTall} />
          <View style={styles.expiringMetric}>
            <ValueLink value={persona.koneOwned} />
            <View style={styles.labelWithInfo}>
              <Text style={styles.metricLabel}>通力物权</Text>
              <InfoIcon />
            </View>
          </View>
          <View style={styles.expiringMetric}>
            <ValueLink value={persona.customerOwned} />
            <View style={styles.labelWithInfo}>
              <Text style={styles.metricLabel}>客户物权</Text>
              <InfoIcon />
            </View>
          </View>
        </View>

              <View style={styles.pagination}>
                <View style={styles.paginationActive} />
                <View style={styles.paginationDot} />
                <View style={styles.paginationDot} />
              </View>
            </View>
          </View>

          <View style={styles.projectGroup}>
            <View style={styles.projectTabs}>
              <View style={styles.projectTabActive}><Text style={styles.projectTabActiveText}>项目 ({persona.projects.length})</Text></View>
              <Text style={styles.projectTabText}>重点关注项目 ({persona.focusProjectCount})</Text>
              <Text style={styles.projectTabText}>区域 ({persona.regionCount})</Text>
            </View>
            {SHOW_PROJECT_SORT_FILTER ? (
              <View style={styles.projectSortRow}>
                <FilterBar
                  accessibilityLabel="项目筛选条件"
                  items={[
                    {
                      accessibilityHint: '选择项目排序方式',
                      accessibilityLabel: `排序方式：${projectSortLabelOf(projectSort)}`,
                      expanded: sortPickerOpen,
                      id: 'project-sort',
                      label: projectSortLabelOf(projectSort),
                      onPress: openSortPicker,
                      testID: 'project-sort-filter',
                    },
                  ]}
                />
              </View>
            ) : null}
            <View style={styles.projectList}>
              {sortedProjects.map((project) => (
                <ProjectCard
                  key={`${persona.id}-${project.id}`}
                  onOpenProjectDetails={onOpenProjectDetails}
                  project={project}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomSafeArea, { paddingBottom: bottomInset }]}>
        <BottomTabBar activeTab="home" onSelectTab={onSelectTab} />
      </View>

      {/* Picker 面板不含遮罩、动画与安全区，由 BottomSheet 宿主负责。 */}
      <BottomSheet
        dismissAccessibilityLabel="关闭排序方式选择"
        onRequestClose={closeSortPicker}
        visible={sortPickerOpen}
      >
        <View style={{ paddingBottom: bottomInset }}>
          <Picker<ProjectSortId>
            cancelText="取消"
            columns={projectSortColumns}
            confirmText="确定"
            onCancel={closeSortPicker}
            onChange={(next) => {
              setDraftProjectSort(next[PROJECT_SORT_COLUMN_ID] ?? DEFAULT_PROJECT_SORT);
            }}
            onConfirm={(values) => {
              setProjectSort(values[PROJECT_SORT_COLUMN_ID] ?? DEFAULT_PROJECT_SORT);
              closeSortPicker();
            }}
            testID="project-sort-picker"
            title
            titleText="排序方式"
            value={{ [PROJECT_SORT_COLUMN_ID]: draftProjectSort }}
          />
        </View>
      </BottomSheet>

      {/* 演示用的人物切换抽屉：默认收起，悬浮在页面右侧，不属于页面内容。 */}
      <SideVersionSwitcher
        accessibilityLabel="演示人物切换"
        handleLabel="人物切换"
        itemName="人物"
        onChange={setPersonaId}
        options={personaOptions}
        top="45%"
        value={personaId}
      />
    </View>
    {filterResultsOpen ? (
      <DeviceFilterResultsView
        devices={filteredDevices}
        onBack={() => setFilterResultsOpen(false)}
        onRefilter={() => setFilterDrawerOpen(true)}
        scopeName={persona.scopeName}
        onRemoveOption={(groupId: DeviceFilterGroupId, optionId: string) =>
          setFilterSelection((current) => toggleFilterOption(current, groupId, optionId))}
        selection={filterSelection}
      />
    ) : null}
    <DeviceFilterDrawer
      onConfirm={(next) => {
        setFilterSelection(next);
        setFilterDrawerOpen(false);
        setFilterResultsOpen(true);
      }}
      onRequestClose={() => setFilterDrawerOpen(false)}
      selection={filterSelection}
      visible={filterDrawerOpen}
    />
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.home.pageBackground },
  topChrome: { position: 'relative', overflow: 'hidden', backgroundColor: colors.home.pageBackground },
  heroBackground: { position: 'absolute', top: 0, left: 0, right: 0 },
  hidden: { display: 'none' },
  pressed: { backgroundColor: colors.background.component },
  searchSection: { height: 56, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 8, zIndex: 1 },
  searchField: { height: 40, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, borderRadius: 999, backgroundColor: colors.background.container },
  searchInput: { minWidth: 0, flex: 1, paddingVertical: 0, color: colors.text.primary, ...typographyTokens.title16Regular },
  scroll: { flex: 1, backgroundColor: colors.home.pageBackground },
  scrollContent: { position: 'relative', paddingBottom: 24, backgroundColor: colors.home.pageBackground },
  contentColumn: { gap: 16, paddingHorizontal: 16, paddingTop: 10, zIndex: 1 },
  overviewGroup: { gap: 8 },
  summaryGroup: { gap: 16 },
  projectGroup: { gap: 0 },
  projectList: { gap: 16 },
  projectSortRow: { paddingBottom: 16 },
  overviewCard: { gap: 8, padding: 16, borderWidth: 1, borderColor: colors.background.container, borderRadius: 8, backgroundColor: colors.background.container },
  overviewHeading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  sectionTitle: { color: colors.text.primary, ...typographyTokens.title16Semibold },
  updatedAt: { color: colors.text.secondary, ...typographyTokens.footer12Regular },
  overviewActions: { height: 24, flexDirection: 'row', alignItems: 'center', gap: 16 },
  overviewActionText: { color: colors.text.primary, ...typographyTokens.body14Regular },
  verticalDivider: { width: 1, height: 22, backgroundColor: colors.border.componentStroke },
  overviewMetrics: { minHeight: 80, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  totalMetric: { justifyContent: 'flex-end' },
  totalValue: { color: colors.text.primary, ...typographyTokens.title30Medium },
  labelWithInfo: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  metricLabel: { color: colors.text.secondary, ...typographyTokens.footer12Regular },
  metricValue: { color: colors.text.primary, ...typographyTokens.title16Medium },
  rateMetrics: { flexDirection: 'row', alignItems: 'flex-end', gap: 16 },
  rateMetric: { alignItems: 'center', gap: 4 },
  rateGraphic: { width: 64, height: 56, alignItems: 'center', justifyContent: 'center' },
  rateValue: { position: 'absolute', color: colors.text.secondary, ...typographyTokens.title18Semibold },
  rateUnit: { ...typographyTokens.footer10Semibold },
  contractCard: { gap: 16, overflow: 'hidden', paddingBottom: 16, borderRadius: 8, backgroundColor: colors.background.container },
  contractHeader: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.home.contractHeaderBackground },
  contractHeaderSummary: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contractHeaderLabel: { color: colors.text.secondary, ...typographyTokens.title16Regular },
  contractHeaderValue: { color: colors.brand.active, ...typographyTokens.title16Medium },
  contractHeaderIcon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 4, backgroundColor: colors.brand.disabled },
  contractBody: { marginHorizontal: 16, overflow: 'hidden', borderRadius: 4, backgroundColor: colors.home.protocolBackground },
  protocolTabs: { position: 'relative', height: 38, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  protocolTabsBackground: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  protocolTabActive: { zIndex: 1, height: 38, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingVertical: 8, backgroundColor: colors.home.protocolBackground },
  protocolTabInactive: { minWidth: 0, flex: 1, height: 38, alignItems: 'flex-start', justifyContent: 'center', paddingRight: 8, paddingVertical: 8 },
  protocolTabLabel: { color: colors.text.secondary, ...typographyTokens.body14Regular },
  protocolWedge: { zIndex: 1, flexShrink: 0 },
  protocolCount: { color: colors.text.primary, ...typographyTokens.body14Medium },
  registrationRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16, paddingVertical: 8 },
  registrationPrimary: { minWidth: 96 },
  registrationMetric: { flex: 1 },
  valueLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verticalDividerTall: { width: 1, alignSelf: 'stretch', backgroundColor: colors.home.protocolBorder },
  unregisteredRow: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 16, borderTopWidth: 1, borderTopColor: colors.home.protocolBorder },
  expiringCard: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: colors.background.container },
  expiringMetric: { flex: 1 },
  pagination: { height: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  paginationActive: { width: 18, height: 6, borderRadius: 3, backgroundColor: colors.brand.default },
  paginationDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.brand.disabled },
  projectTabs: { height: 56, flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },

  projectTabActive: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.brand.light },
  projectTabActiveText: { color: colors.brand.default, ...typographyTokens.title16Semibold },
  projectTabText: { paddingHorizontal: 16, paddingVertical: 8, color: colors.text.primary, ...typographyTokens.title16Regular },
  projectCard: { gap: 16, padding: 16, borderRadius: 12, backgroundColor: colors.background.container },
  projectInfo: { gap: 12 },
  projectHeader: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  projectName: { minWidth: 0, flex: 1, color: colors.text.primary, ...typographyTokens.title16Medium },
  projectAddress: { color: colors.text.secondary, ...typographyTokens.body14Regular, lineHeight: 20 },
  healthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  projectScore: { minWidth: 0, flex: 1, color: colors.text.secondary, ...typographyTokens.body14Regular, lineHeight: 20 },
  projectScoreStrong: { color: colors.home.strongText, ...typographyTokens.body14Medium, lineHeight: 20 },
  healthTag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, backgroundColor: colors.success.light },
  healthTagText: { color: colors.success.default, ...typographyTokens.footer12Regular },
  projectDivider: { height: 0, borderTopWidth: 1, borderTopColor: colors.border.componentStroke, borderStyle: 'dashed' },
  projectFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  projectCounts: { minWidth: 0, flex: 1, flexDirection: 'row', gap: 12 },
  projectCountLabel: { color: colors.text.secondary, ...typographyTokens.footer12Regular },
  projectCountValue: { color: colors.text.primary },
  expandAction: { height: 18, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  expandText: { color: colors.text.brand, ...typographyTokens.body14Medium },
  chevronFlipped: { transform: [{ rotate: '180deg' }] },
  deviceList: { gap: 16 },
  refreshRow: { alignItems: 'flex-start' },
  deviceCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 10, backgroundColor: colors.brand.light },
  deviceBody: { minWidth: 0, flex: 1, gap: 8 },
  deviceTitle: { color: colors.text.primary, ...typographyTokens.paragraph13Semibold, fontWeight: '500' },
  bottomSafeArea: { backgroundColor: colors.background.container },
});
