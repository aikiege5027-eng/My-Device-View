import React, { useCallback, useMemo, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { chartTokens, typographyTokens } from '../designTokens';
import { areaPath, ChartCurve, ChartPoint, linePath, niceStep } from './chartGeometry';

export type LineChartTheme = 'light' | 'dark';
export type LineChartCurve = ChartCurve;
/**
 * - `default`：单坐标系，所有系列共用 y 轴（Figma 前 9 种折线图）。
 * - `mirror`：X 轴对称，`series[1]` 在上方向上、`series[0]` 在下方向下（Figma `X轴对称折线图`）。
 * - `opposed`：上下 X 轴，`series[0]` 从底部向上、`series[1]` 从顶部向下（Figma `上下X轴折线图`）。
 */
export type LineChartLayout = 'default' | 'mirror' | 'opposed';

export type LineChartSeries = {
  /** 图例与提示框中的系列名。 */
  name: string;
  /** 与 `categories` 一一对应的数值，需为非负数。 */
  data: number[];
  /** 覆盖默认系列色。Figma 只定义 3 个系列色，第 4 个起必须显式传入。 */
  color?: string;
};

export type LineChartHighlight = {
  /** 起止位置，单位为分类下标，可为小数。 */
  from: number;
  to: number;
};

/** 水平参考线，例如阈值线。 */
export type LineChartReferenceLine = {
  /** y 轴上的数值。 */
  value: number;
  /** 线色。Figma 图表规范未定义参考线颜色，由调用方传入语义 token。 */
  color: string;
  /** 在 y 轴数字列标出该数值（经 `formatValue` 格式化，文字用线色）。 */
  showValue?: boolean;
};
export type LineChartProps = {
  /** 与 `series[].data` 等长的 x 轴分类。空字符串表示该位置不显示文字（密集数据用）。 */
  categories: string[];
  series: LineChartSeries[];
  title?: string;
  subtitle?: string;
  theme?: LineChartTheme;
  /** `linear` 直线、`smooth` 平滑曲线、`step` 阶梯线。 */
  curve?: LineChartCurve;
  /** 填充折线下方面积。 */
  area?: boolean;
  /** 堆叠：`series[0]` 位于最上层，数值逐层累加。仅 `layout=default` 生效。 */
  stacked?: boolean;
  layout?: LineChartLayout;
  /**
   * 水平参考线，与网格线同样的虚线样式，画在网格之上、折线之下。仅 `layout=default` 生效。
   * Figma 稿没有参考线，这是应业务需求补充的形态。
   */
  referenceLines?: readonly LineChartReferenceLine[];
  /** 区域高亮，仅 `layout=default` 生效。 */
  highlight?: LineChartHighlight;
  /**
   * 首尾数据点贴到网格左右边缘，折线横向铺满（仅 `layout=default` 生效）。
   * 首个 / 末个 x 轴文字分别左对齐 / 右对齐到点位，避免溢出画布。
   * Figma 稿只有内缩版式，这是应移动端卡片需求补充的形态。
   */
  edgeToEdge?: boolean;
  /** 是否绘制数据点。默认 `layout=default` 时显示，其余版式隐藏。 */
  showMarkers?: boolean;
  /** 是否显示图例。默认多系列时显示。 */
  legend?: boolean;
  /** 触摸 / 点击时显示十字准线与数据提示框，仅 `layout=default` 生效。 */
  tooltip?: boolean;
  /**
   * 提示框标题，与 `categories` 等长。密集数据的轴文字传了空字符串时，
   * 用它给每个点提供完整的分类名；缺省时用 `categories`。
   */
  tooltipCategories?: string[];
  /** 受控的高亮分类下标，`null` 表示不显示。 */
  activeIndex?: number | null;
  defaultActiveIndex?: number | null;
  onActiveIndexChange?: (index: number) => void;
  /** y 轴最大值；缺省时按数据取整齐刻度。 */
  yMax?: number;
  formatValue?: (value: number) => string;
  /** 卡片高度，默认 Figma 基准 `320`。宽度由父容器决定。 */
  height?: number;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

type Band = { baselineY: number; direction: 1 | -1; unit: number };
type GridRow = { y: number; left?: number; right?: number; solid?: boolean };
type Frame = {
  xs: number[];
  bands: Band[];
  rows: GridRow[];
  gridLeft: number;
  gridRight: number;
  top: number;
  bottom: number;
  xLabelTops: number[];
  step: number;
  compact: boolean;
  rightColumn: boolean;
};

const tokens = chartTokens;
const MIRROR_EDGE = 8;
const MIRROR_LABEL_ROW = 16;

function computeFrame(
  layout: LineChartLayout,
  width: number,
  height: number,
  count: number,
  maxValue: number,
  yMax: number | undefined,
  edgeToEdge = false,
): Frame {
  const axis = tokens.axis;
  const intervals = layout === 'mirror' ? axis.tickIntervalsMirror : axis.tickIntervals;
  const step = yMax && yMax > 0 ? yMax / intervals : niceStep(maxValue, intervals);
  const spread = (start: number, end: number) =>
    Array.from({ length: count }, (_, i) =>
      count === 1 ? (start + end) / 2 : start + ((end - start) * i) / (count - 1),
    );

  if (layout === 'mirror') {
    const pitch = (height - MIRROR_EDGE * 2 - MIRROR_LABEL_ROW * 2) / (intervals * 2);
    const topBase = MIRROR_EDGE + intervals * pitch;
    const bottomBase = topBase + MIRROR_LABEL_ROW * 2;
    const rows: GridRow[] = [];
    for (let k = 1; k <= intervals; k += 1) {
      rows.push({ y: topBase - k * pitch, left: k * step });
      rows.push({ y: bottomBase + k * pitch, left: k * step });
    }
    rows.push({ y: topBase, left: 0, solid: true }, { y: bottomBase, left: 0, solid: true });
    const inset = axis.yLabelColumnWidth + axis.plotInsetCompact;
    return {
      xs: spread(inset, width - axis.plotInsetCompact),
      bands: [
        { baselineY: bottomBase, direction: -1, unit: pitch / step },
        { baselineY: topBase, direction: 1, unit: pitch / step },
      ],
      rows,
      gridLeft: axis.yLabelColumnWidth,
      gridRight: width,
      top: MIRROR_EDGE,
      bottom: height - MIRROR_EDGE,
      xLabelTops: [topBase + 3, topBase + MIRROR_LABEL_ROW + 1],
      step,
      compact: true,
      rightColumn: false,
    };
  }

  if (layout === 'opposed') {
    const pitch = (height - MIRROR_EDGE - axis.xLabelZoneHeight) / intervals;
    const top = MIRROR_EDGE;
    const bottom = top + intervals * pitch;
    const rows: GridRow[] = [];
    for (let k = 0; k <= intervals; k += 1) {
      rows.push({
        y: top + k * pitch,
        left: (intervals - k) * step,
        right: k * step,
        solid: k === 0 || k === intervals,
      });
    }
    const gridRight = width - axis.yLabelColumnWidthRight;
    const inset = axis.plotInsetCompact;
    return {
      xs: spread(axis.yLabelColumnWidth + inset, gridRight - inset),
      bands: [
        { baselineY: bottom, direction: 1, unit: pitch / step },
        { baselineY: top, direction: -1, unit: pitch / step },
      ],
      rows,
      gridLeft: axis.yLabelColumnWidth,
      gridRight,
      top,
      bottom,
      xLabelTops: [bottom + axis.xLabelOffset],
      step,
      compact: false,
      rightColumn: true,
    };
  }

  const baseline = height - axis.xLabelZoneHeight;
  const first = (height - axis.xLabelZoneHeight - 20) / (intervals * 2);
  const pitch = (baseline - first) / intervals;
  const rows: GridRow[] = [{ y: baseline, left: 0, solid: true }];
  for (let k = 1; k <= intervals; k += 1) rows.push({ y: baseline - k * pitch, left: k * step });
  return {
    // 贴边时内缩一个标记点半径（含描边），让首尾标记点不被画布裁掉。
    xs: edgeToEdge
      ? spread(axis.yLabelColumnWidth + EDGE_MARKER_INSET, width - EDGE_MARKER_INSET)
      : spread(axis.plotInsetStart, width - axis.plotInsetEnd),
    bands: [{ baselineY: baseline, direction: 1, unit: pitch / step }],
    rows,
    gridLeft: axis.yLabelColumnWidth,
    gridRight: width,
    top: baseline - intervals * pitch,
    bottom: baseline,
    xLabelTops: [baseline + axis.xLabelOffset],
    step,
    compact: false,
    rightColumn: false,
  };
}

function trimNumber(value: number) {
  return Math.round(value * 1e6) / 1e6;
}

function LegendMarker({ color, fill }: { color: string; fill: string }) {
  const m = tokens.header.legendMarker;
  const centerX = m.width / 2;
  const centerY = m.height / 2;
  return (
    <Svg width={m.width} height={m.height} viewBox={`0 0 ${m.width} ${m.height}`}>
      <Line x1={0.75} y1={centerY} x2={0.75 + m.segmentLength} y2={centerY} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
      <Circle cx={centerX} cy={centerY} r={m.circleRadius} fill={fill} stroke={color} strokeWidth={m.circleStrokeWidth} />
      <Line x1={m.width - 0.75 - m.segmentLength} y1={centerY} x2={m.width - 0.75} y2={centerY} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

/**
 * 折线图。
 *
 * 一个组件覆盖 Figma `折线图 LineChart`（`202:2`）的 12 种形态，Light / Dark 各一套：
 * 基础、平滑、面积、平滑面积、堆叠、堆叠平滑、堆叠面积、堆叠平滑面积、区域高亮、
 * X 轴对称、上下 X 轴、阶梯。形态由正交的 props 组合得到（`curve` × `area` × `stacked`
 * 以及 `highlight` / `layout`），不按形态拆成 12 个组件。
 *
 * 图形由 `react-native-svg` 按数据实时绘制，不使用 Figma 导出的位图 / SVG 资产；
 * 坐标轴文字用原生 `Text`，随系统字体渲染。
 */
export function LineChart({
  accessibilityLabel,
  activeIndex: activeIndexProp,
  area = false,
  categories,
  curve = 'linear',
  defaultActiveIndex = null,
  edgeToEdge = false,
  formatValue,
  height = tokens.card.height,
  highlight,
  layout = 'default',
  legend,
  onActiveIndexChange,
  referenceLines,
  series,
  showMarkers,
  stacked = false,
  style,
  subtitle,
  testID,
  theme = 'light',
  title,
  tooltip = false,
  tooltipCategories,
  yMax,
}: LineChartProps) {
  const colors = tokens.themes[theme];
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [innerActive, setInnerActive] = useState<number | null>(defaultActiveIndex);
  const [tooltipWidth, setTooltipWidth] = useState(0);
  const isDefault = layout === 'default';
  const activeIndex = activeIndexProp === undefined ? innerActive : activeIndexProp;
  const markersVisible = showMarkers ?? isDefault;
  const legendVisible = legend ?? series.length > 1;
  const tooltipEnabled = tooltip && isDefault;
  const stackedActive = stacked && isDefault;
  const format = formatValue ?? ((value: number) => String(trimNumber(value)));

  if (__DEV__) {
    series.forEach((item, index) => {
      if (item.data.length !== categories.length) {
        console.warn(`LineChart: series "${item.name}" has ${item.data.length} values for ${categories.length} categories.`);
      }
      if (!item.color && index >= tokens.categorical.length) {
        console.warn('LineChart: Figma defines 3 categorical colors; pass `color` for series 4 and up.');
      }
    });
    if (!isDefault && series.length !== 2) {
      console.warn(`LineChart: layout="${layout}" expects exactly 2 series.`);
    }
  }

  const seriesColors = series.map(
    (item, index) => item.color ?? tokens.categorical[index % tokens.categorical.length]!,
  );

  const plotted = useMemo(() => {
    if (!stackedActive) return series.map((item) => item.data);
    return series.map((_, index) =>
      categories.map((__, point) =>
        series.slice(index).reduce((sum, item) => sum + (item.data[point] ?? 0), 0),
      ),
    );
  }, [categories, series, stackedActive]);

  const maxValue = useMemo(
    () => plotted.reduce((max, values) => Math.max(max, ...values, 0), 0),
    [plotted],
  );

  const frame = useMemo(
    () =>
      size
        ? computeFrame(layout, size.width, size.height, categories.length, maxValue, yMax, edgeToEdge && isDefault)
        : null,
    [categories.length, edgeToEdge, isDefault, layout, maxValue, size, yMax],
  );

  const setActive = useCallback(
    (index: number) => {
      if (activeIndexProp === undefined) setInnerActive(index);
      onActiveIndexChange?.(index);
    },
    [activeIndexProp, onActiveIndexChange],
  );

  const pickIndex = useCallback(
    (event: GestureResponderEvent) => {
      if (!frame || frame.xs.length === 0) return;
      const x = event.nativeEvent.locationX;
      let best = 0;
      frame.xs.forEach((value, index) => {
        if (Math.abs(value - x) < Math.abs((frame.xs[best] ?? 0) - x)) best = index;
      });
      if (best !== activeIndex) setActive(best);
    },
    [activeIndex, frame, setActive],
  );

  const onCanvasLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height: h } = event.nativeEvent.layout;
    setSize((prev) => (prev && prev.width === width && prev.height === h ? prev : { width, height: h }));
  }, []);

  const labelStyle = frame?.compact ? tokens.axis.labelCompact : tokens.axis.label;
  const bottomPadding =
    layout === 'mirror'
      ? tokens.card.paddingBottomMirror
      : layout === 'opposed'
        ? tokens.card.paddingBottomOpposed
        : tokens.card.paddingBottom;
  const headerGap = isDefault ? tokens.header.gap : tokens.header.gapCompact;

  const summary =
    accessibilityLabel ??
    [
      title ?? '折线图',
      subtitle,
      `共 ${series.length} 个系列，${categories.length} 个数据点`,
      categories.length <= 12
        ? series
            .map(
              (item) =>
                `${item.name}：${categories.map((name, i) => `${name} ${item.data[i] ?? ''}`).join('，')}`,
            )
            .join('；')
        : undefined,
    ]
      .filter(Boolean)
      .join('，');

  const lineWidth = layout === 'opposed' ? tokens.series.lineWidthOpposed : tokens.series.lineWidth;
  const areaOpacity = layout === 'opposed' ? tokens.series.areaOpacityOpposed : tokens.series.areaOpacity;

  const renderChart = (f: Frame, canvas: { width: number; height: number }) => {
    const pointsOf = (seriesIndex: number, values: number[]): ChartPoint[] => {
      const band = f.bands[layout === 'default' ? 0 : seriesIndex] ?? f.bands[0]!;
      return f.xs.map((x, i) => ({
        x,
        y: band.baselineY - band.direction * (values[i] ?? 0) * band.unit,
      }));
    };
    const baselinePoints = (seriesIndex: number): ChartPoint[] => {
      const band = f.bands[layout === 'default' ? 0 : seriesIndex] ?? f.bands[0]!;
      return f.xs.map((x) => ({ x, y: band.baselineY }));
    };
    const xAt = (position: number) => {
      const clamped = Math.min(Math.max(position, 0), Math.max(f.xs.length - 1, 0));
      const lower = Math.floor(clamped);
      const upper = Math.ceil(clamped);
      const a = f.xs[lower] ?? 0;
      const b = f.xs[upper] ?? a;
      return a + (b - a) * (clamped - lower);
    };
    const dash = (pattern: readonly number[]) => pattern.join(' ');
    const drawArea = area || layout === 'opposed';

    // 先画下层系列，保证上层折线与标记点不被面积盖住。
    const order = series.map((_, index) => index).reverse();

    return (
      <Svg
        width={canvas.width}
        height={canvas.height}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      >
        {f.rows.map((row) => (
          <Line
            key={`row-${row.y}`}
            x1={f.gridLeft}
            x2={f.gridRight}
            y1={row.y}
            y2={row.y}
            stroke={row.solid ? colors.axisline : colors.gridline}
            strokeWidth={row.solid ? tokens.axis.axisStrokeWidth : tokens.axis.gridStrokeWidth}
            strokeDasharray={row.solid ? undefined : dash(tokens.axis.gridDash)}
          />
        ))}
        {isDefault
          ? referenceLines?.map((line) => {
              const band = f.bands[0]!;
              const y = band.baselineY - band.direction * line.value * band.unit;
              return (
                <Line
                  key={`reference-${line.value}`}
                  x1={f.gridLeft}
                  x2={f.gridRight}
                  y1={y}
                  y2={y}
                  stroke={line.color}
                  strokeWidth={tokens.axis.gridStrokeWidth}
                  strokeDasharray={dash(tokens.axis.gridDash)}
                />
              );
            })
          : null}
        {isDefault && highlight ? (
          <>
            <Rect
              x={xAt(highlight.from)}
              y={f.top}
              width={Math.max(xAt(highlight.to) - xAt(highlight.from), 0)}
              height={f.bottom - f.top}
              fill={tokens.categorical[0]}
              fillOpacity={tokens.highlight.opacity}
            />
            {[highlight.from, highlight.to].map((position) => (
              <Line
                key={`edge-${position}`}
                x1={xAt(position)}
                x2={xAt(position)}
                y1={f.top}
                y2={f.bottom}
                stroke={colors.tooltipAxis}
                strokeWidth={1}
                strokeLinecap="round"
                strokeDasharray={dash(tokens.highlight.edgeDash)}
              />
            ))}
          </>
        ) : null}
        {order.map((index) => {
          const color = seriesColors[index]!;
          const upper = pointsOf(index, plotted[index] ?? []);
          const lower = stackedActive
            ? plotted[index + 1]
              ? pointsOf(index, plotted[index + 1]!)
              : baselinePoints(index)
            : baselinePoints(index);
          return (
            <React.Fragment key={`series-${index}`}>
              {drawArea ? (
                <Path d={areaPath(upper, lower, curve)} fill={color} fillOpacity={areaOpacity} />
              ) : null}
              <Path
                d={linePath(upper, curve)}
                fill="none"
                stroke={color}
                strokeWidth={lineWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {markersVisible
                ? upper.map((point, i) => (
                    <Circle
                      key={`marker-${index}-${i}`}
                      cx={point.x}
                      cy={point.y}
                      r={tokens.series.markerRadius}
                      fill={colors.markerFill}
                      stroke={color}
                      strokeWidth={tokens.series.markerStrokeWidth}
                    />
                  ))
                : null}
            </React.Fragment>
          );
        })}
        {tooltipEnabled && activeIndex !== null && f.xs[activeIndex] !== undefined ? (
          <Line
            x1={f.xs[activeIndex]}
            x2={f.xs[activeIndex]}
            y1={f.top}
            y2={f.bottom}
            stroke={colors.tooltipAxis}
            strokeWidth={1}
            strokeLinecap="round"
            strokeDasharray={dash(tokens.tooltip.crosshairDash)}
          />
        ) : null}
      </Svg>
    );
  };

  const renderLabels = (f: Frame, canvasWidth: number) => {
    const textColor = { color: colors.axisLabel };
    const lineHeight = labelStyle.lineHeight;
    const band = f.bands[0]!;
    return (
      <>
        {isDefault
          ? referenceLines
              ?.filter((line) => line.showValue)
              .map((line) => (
                <Text
                  key={`reference-label-${line.value}`}
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={[
                    labelStyle,
                    { color: line.color },
                    styles.yLabel,
                    {
                      top: band.baselineY - band.direction * line.value * band.unit - lineHeight / 2,
                      left: -Y_LABEL_OVERFLOW,
                      width: Y_LABEL_OVERFLOW + tokens.axis.yLabelColumnWidth - tokens.axis.yLabelGap,
                    },
                  ]}
                >
                  {format(line.value)}
                </Text>
              ))
          : null}
        {f.rows.map((row) => (
          <React.Fragment key={`label-${row.y}`}>
            {row.left !== undefined ? (
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={[
                  labelStyle,
                  textColor,
                  styles.yLabel,
                  {
                    top: row.y - lineHeight / 2,
                    // 右边缘固定在数字列内侧，向左留出足够宽度，避免三位数换行。
                    left: -Y_LABEL_OVERFLOW,
                    width: Y_LABEL_OVERFLOW + tokens.axis.yLabelColumnWidth - tokens.axis.yLabelGap,
                  },
                ]}
              >
                {format(row.left)}
              </Text>
            ) : null}
            {row.right !== undefined ? (
              <Text
                allowFontScaling={false}
                style={[
                  labelStyle,
                  textColor,
                  styles.yLabelRight,
                  { top: row.y - lineHeight / 2, left: canvasWidth - tokens.axis.yLabelColumnWidthRight },
                ]}
              >
                {format(row.right)}
              </Text>
            ) : null}
          </React.Fragment>
        ))}
        {f.xLabelTops.map((top, rowIndex) =>
          categories.map((name, i) =>
            name ? (
              <Text
                key={`x-${rowIndex}-${i}`}
                allowFontScaling={false}
                numberOfLines={1}
                style={[labelStyle, textColor, styles.xLabel, xLabelPosition(f.xs[i] ?? 0, i), { top }]}
              >
                {name}
              </Text>
            ) : null,
          ),
        )}
      </>
    );
  };

  /** 贴边时首尾文字对齐到点位（左 / 右对齐），其余居中于点位。 */
  const xLabelPosition = (x: number, index: number): { left: number; textAlign: 'left' | 'center' | 'right' } => {
    const edge = edgeToEdge && isDefault;
    if (edge && index === 0) return { left: x - EDGE_MARKER_INSET, textAlign: 'left' };
    if (edge && index === categories.length - 1) {
      return { left: x + EDGE_MARKER_INSET - X_LABEL_WIDTH, textAlign: 'right' };
    }
    return { left: x - X_LABEL_WIDTH / 2, textAlign: 'center' };
  };

  const renderTooltip = (f: Frame, canvasWidth: number) => {
    if (!tooltipEnabled || activeIndex === null) return null;
    const x = f.xs[activeIndex];
    if (x === undefined) return null;
    const t = tokens.tooltip;
    const tooltipTitle = tooltipCategories?.[activeIndex] ?? categories[activeIndex];
    const flip = tooltipWidth > 0 && x + t.offset + tooltipWidth > canvasWidth;
    const left = flip ? x - t.offset - tooltipWidth : x + t.offset;
    return (
      <View
        pointerEvents="none"
        onLayout={(event) => setTooltipWidth(event.nativeEvent.layout.width)}
        style={[
          styles.tooltip,
          {
            backgroundColor: colors.tooltipBackground,
            left: Math.max(left, 0),
            top: f.top + 6,
            opacity: tooltipWidth > 0 ? 1 : 0,
            shadowColor: t.shadow.color,
            shadowOpacity: t.shadow.opacity,
            shadowRadius: t.shadow.radius,
            shadowOffset: { width: t.shadow.offsetX, height: t.shadow.offsetY },
          },
        ]}
      >
        <View style={styles.tooltipColumn}>
          <Text allowFontScaling={false} style={[labelStyle, { color: colors.legendText }]}>
            {tooltipTitle}
          </Text>
          {series.map((item, index) => (
            <View key={`tip-name-${index}`} style={styles.tooltipName}>
              <View style={[styles.tooltipDot, { backgroundColor: seriesColors[index] }]} />
              <Text allowFontScaling={false} style={[labelStyle, { color: colors.legendText }]}>
                {item.name}
              </Text>
            </View>
          ))}
        </View>
        <View style={[styles.tooltipColumn, styles.tooltipValues]}>
          <Text allowFontScaling={false} style={[labelStyle, { opacity: 0 }]}>
            {tooltipTitle}
          </Text>
          {series.map((item, index) => (
            <Text
              key={`tip-value-${index}`}
              allowFontScaling={false}
              style={[labelStyle, styles.tooltipValue, { color: colors.title }]}
            >
              {format(item.data[activeIndex] ?? 0)}
            </Text>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={summary}
      testID={testID}
      style={[
        styles.card,
        {
          backgroundColor: colors.background,
          height,
          paddingBottom: bottomPadding,
          shadowColor: tokens.card.shadow.color,
          shadowOpacity: tokens.card.shadow.opacity,
          shadowRadius: tokens.card.shadow.radius,
        },
        style,
      ]}
    >
      {title || legendVisible ? (
        <View style={[styles.header, { marginBottom: headerGap }]}>
          {title ? (
            <Text
              accessibilityRole="header"
              numberOfLines={1}
              style={[typographyTokens.title16Semibold, styles.title, { color: colors.title }]}
            >
              {title}
            </Text>
          ) : null}
          {legendVisible ? (
            <View style={styles.legend}>
              {series.map((item, index) => (
                <View key={`legend-${index}`} style={styles.legendItem}>
                  <LegendMarker color={seriesColors[index]!} fill={colors.markerFill} />
                  <Text allowFontScaling={false} style={[tokens.axis.label, { color: colors.title }]}>
                    {item.name}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
      {subtitle ? (
        <Text
          numberOfLines={1}
          style={[typographyTokens.footer12Regular, styles.subtitle, { color: colors.subtitle }]}
        >
          {subtitle}
        </Text>
      ) : null}
      <View style={styles.canvas} onLayout={onCanvasLayout}>
        {size && frame ? (
          <>
            {renderChart(frame, size)}
            {renderLabels(frame, size.width)}
            {renderTooltip(frame, size.width)}
            {tooltipEnabled ? (
              <View
                style={StyleSheet.absoluteFill}
                onStartShouldSetResponder={() => true}
                onMoveShouldSetResponder={() => true}
                onResponderGrant={pickIndex}
                onResponderMove={pickIndex}
              />
            ) : null}
          </>
        ) : null}
      </View>
    </View>
  );
}

const X_LABEL_WIDTH = 60;
/** 贴边版式首尾点位到网格边缘的距离：标记点半径加半个描边。 */
const EDGE_MARKER_INSET = tokens.series.markerRadius + tokens.series.markerStrokeWidth / 2;
const Y_LABEL_OVERFLOW = 24;

const styles = StyleSheet.create({
  card: {
    borderRadius: tokens.card.radius,
    paddingHorizontal: tokens.card.paddingHorizontal,
    paddingTop: tokens.card.paddingTop,
    shadowOffset: { width: 0, height: 0 },
    elevation: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    minHeight: tokens.header.rowHeight,
  },
  title: {
    flexShrink: 0,
    marginRight: tokens.header.legendGap,
  },
  legend: {
    alignItems: 'center',
    columnGap: tokens.header.legendGap,
    flexBasis: 'auto',
    flexDirection: 'row',
    flexGrow: 1,
    justifyContent: 'center',
  },
  legendItem: {
    alignItems: 'center',
    columnGap: tokens.header.legendItemGap,
    flexDirection: 'row',
  },
  subtitle: {
    height: tokens.header.subtitleHeight,
  },
  canvas: {
    flex: 1,
  },
  yLabel: {
    position: 'absolute',
    textAlign: 'right',
  },
  yLabelRight: {
    position: 'absolute',
    textAlign: 'left',
  },
  xLabel: {
    position: 'absolute',
    textAlign: 'center',
    width: X_LABEL_WIDTH,
  },
  tooltip: {
    borderRadius: tokens.tooltip.radius,
    columnGap: tokens.tooltip.columnGap,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minWidth: tokens.tooltip.minWidth,
    padding: tokens.tooltip.padding,
    position: 'absolute',
  },
  tooltipColumn: {
    rowGap: tokens.tooltip.rowGap,
  },
  tooltipValues: {
    alignItems: 'flex-end',
  },
  tooltipName: {
    alignItems: 'center',
    columnGap: tokens.tooltip.dotGap,
    flexDirection: 'row',
  },
  tooltipDot: {
    borderRadius: tokens.tooltip.dotSize / 2,
    height: tokens.tooltip.dotSize,
    width: tokens.tooltip.dotSize,
  },
  tooltipValue: {
    fontWeight: '500',
  },
});
