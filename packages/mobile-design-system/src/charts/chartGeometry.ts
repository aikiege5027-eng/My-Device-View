/**
 * 图表几何工具：把像素坐标点转成 SVG 路径。
 * 不依赖 React / React Native，便于后续其他图表类型复用。
 */
export type ChartPoint = { x: number; y: number };
export type ChartCurve = 'linear' | 'smooth' | 'step';

type CurveSegment = {
  to: ChartPoint;
  /** 存在时为三次贝塞尔，否则为直线。 */
  c1?: ChartPoint;
  c2?: ChartPoint;
};

type CurvePath = { start: ChartPoint; segments: CurveSegment[] };

const fmt = (value: number) => String(Math.round(value * 100) / 100);
const pt = (point: ChartPoint) => `${fmt(point.x)} ${fmt(point.y)}`;

/** 单调三次插值的切线（Fritsch–Carlson），保证曲线不会越过相邻数据点的取值范围。 */
function monotoneTangents(points: ChartPoint[]): number[] {
  const n = points.length;
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const dx = b.x - a.x;
    slopes.push(dx === 0 ? 0 : (b.y - a.y) / dx);
  }
  const tangents: number[] = [];
  for (let i = 0; i < n; i += 1) {
    if (i === 0) tangents.push(slopes[0] ?? 0);
    else if (i === n - 1) tangents.push(slopes[n - 2] ?? 0);
    else {
      const prev = slopes[i - 1] ?? 0;
      const next = slopes[i] ?? 0;
      tangents.push(prev * next <= 0 ? 0 : (prev + next) / 2);
    }
  }
  for (let i = 0; i < n - 1; i += 1) {
    const slope = slopes[i] ?? 0;
    if (slope === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
      continue;
    }
    const alpha = (tangents[i] ?? 0) / slope;
    const beta = (tangents[i + 1] ?? 0) / slope;
    const radius = alpha * alpha + beta * beta;
    if (radius > 9) {
      const scale = 3 / Math.sqrt(radius);
      tangents[i] = scale * alpha * slope;
      tangents[i + 1] = scale * beta * slope;
    }
  }
  return tangents;
}

function buildCurve(points: ChartPoint[], curve: ChartCurve): CurvePath {
  const start = points[0] ?? { x: 0, y: 0 };
  const segments: CurveSegment[] = [];
  if (curve === 'smooth' && points.length > 2) {
    const tangents = monotoneTangents(points);
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1]!;
      const b = points[i]!;
      const dx = (b.x - a.x) / 3;
      segments.push({
        c1: { x: a.x + dx, y: a.y + (tangents[i - 1] ?? 0) * dx },
        c2: { x: b.x - dx, y: b.y - (tangents[i] ?? 0) * dx },
        to: b,
      });
    }
  } else if (curve === 'step') {
    // Figma 阶梯折线：先在上一个点的 x 处竖直变化，再水平走到当前点（step-before）。
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1]!;
      const b = points[i]!;
      segments.push({ to: { x: a.x, y: b.y } });
      segments.push({ to: b });
    }
  } else {
    for (let i = 1; i < points.length; i += 1) segments.push({ to: points[i]! });
  }
  return { start, segments };
}

function reverseCurve(path: CurvePath): CurvePath {
  const reversed: CurveSegment[] = [];
  let from = path.start;
  const froms: ChartPoint[] = [];
  for (const segment of path.segments) {
    froms.push(from);
    from = segment.to;
  }
  for (let i = path.segments.length - 1; i >= 0; i -= 1) {
    const segment = path.segments[i]!;
    reversed.push({ to: froms[i]!, c1: segment.c2, c2: segment.c1 });
  }
  return { start: from, segments: reversed };
}

function segmentsToD(segments: CurveSegment[]): string {
  return segments
    .map((segment) =>
      segment.c1 && segment.c2
        ? `C${pt(segment.c1)} ${pt(segment.c2)} ${pt(segment.to)}`
        : `L${pt(segment.to)}`,
    )
    .join('');
}

/** 折线路径。 */
export function linePath(points: ChartPoint[], curve: ChartCurve): string {
  if (points.length === 0) return '';
  const path = buildCurve(points, curve);
  return `M${pt(path.start)}${segmentsToD(path.segments)}`;
}

/** 两条折线之间的闭合面积路径（`lower` 取与 `upper` 相同的曲线类型）。 */
export function areaPath(upper: ChartPoint[], lower: ChartPoint[], curve: ChartCurve): string {
  if (upper.length === 0 || lower.length === 0) return '';
  const top = buildCurve(upper, curve);
  const bottom = reverseCurve(buildCurve(lower, curve));
  return `M${pt(top.start)}${segmentsToD(top.segments)}L${pt(bottom.start)}${segmentsToD(bottom.segments)}Z`;
}

/** 在 `intervals` 个等分刻度下，取不小于 `max` 的整齐刻度步长（1 / 2 / 5 × 10^n）。 */
export function niceStep(max: number, intervals: number): number {
  if (!Number.isFinite(max) || max <= 0) return 1;
  const raw = max / intervals;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const normalized = raw / magnitude;
  const factor = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return factor * magnitude;
}
