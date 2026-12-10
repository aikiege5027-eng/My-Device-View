---
inclusion: manual
---
# 数据可视化图表体系

在聊天中用 `#data-visualization` 调用。新增图表、修改 `LineChart`、或把图表放进页面之前先读本文件。

## 权威来源
- Figma 文件：[China Data Visualization](https://www.figma.com/design/f4nG73gc9qgxn2vwk0GElY/China-Data-Visualization?node-id=202-2)，file key `f4nG73gc9qgxn2vwk0GElY`。
- 已录入：折线图 `LineChart`，节点 `202:2`。Dark 画板 `212:10931`，Light 画板 `212:7833`。
- 实现前必须读取最新节点，本文件只是摘要。冲突时以 Figma 为准，并同步更新 token 与本文件。
- 读取方式：先 `create_session`，之后每次 `get_design_context` / `get_variable_defs` / `get_screenshot` 都带返回的 `sessionId`。不带时 `get_design_context` 会报 “nothing selected”。
- 主题变量取 Light `212:8227`、Dark `2456:16642` 的 `get_variable_defs`。

## 代码位置
- 组件与路径工具：`packages/mobile-design-system/src/charts/`（`LineChart.tsx`、`chartGeometry.ts`）。
- Token：`packages/mobile-design-system/src/designTokens.ts` 的 `chartTokens`。颜色、线宽、间距、字号只从这里读，不写裸值。
- 从 `@kone/mobile-design-system` 根入口导入 `LineChart` 与类型，业务页面不得复制源码。
- 完整规范在 `packages/mobile-design-system/docs/line-chart.md`，改动图表时同步更新那里。

## 体系规则
- 每种图表一个组件，同一图表的形态用正交 props 组合，不为每种形态拆组件。
- 图形用 `react-native-svg` 按数据绘制，不使用 Figma 导出的 SVG（那是写死的示例数据）。轴文字、图例、提示框用原生 `Text` / `View`。
- Light / Dark 由 `theme` 属性决定，取值来自 `chartTokens.themes`，不并入 `colorThemes`。
- 系列色只有 `chartTokens.categorical` 的 3 个。第 4 个系列起由调用方传 `series[].color`，不自行补色。
- 稿中没有的状态（图例点击、负值、提示框动效、读屏切换数据点）不自行补值，需要时先回到 Figma 或向用户确认。
- 新增图表类型时：把路径与刻度计算放进 `chartGeometry.ts` 或同级纯函数文件，补 `chartTokens`，从 `src/index.ts` 导出组件与类型，在 `design-system.md` 注册表加一行、在 `docs/` 新增 `<图表>.md` 并登记到专题索引，README 公共 API 加一行。

## LineChart 速查
12 种形态 × Light / Dark：基础、平滑、面积、平滑面积、堆叠、堆叠平滑、堆叠面积、堆叠平滑面积、区域高亮、X 轴对称、上下 X 轴、阶梯。

| 形态 | props |
| --- | --- |
| 基础 / 平滑 / 阶梯 | `curve='linear' \| 'smooth' \| 'step'` |
| 面积 | `area` |
| 堆叠 | `stacked`（`series[0]` 在最上层），可叠加 `curve`、`area` |
| 区域高亮 | `highlight={{ from, to }}`（分类下标，可为小数），稿中不显示标记点：`showMarkers={false}` |
| X 轴对称 | `layout='mirror'`，恰好 2 个系列，`series[0]` 在下、`series[1]` 在上 |
| 上下 X 轴 | `layout='opposed'`，恰好 2 个系列，`series[0]` 从底向上、`series[1]` 从顶向下 |
| 数据提示框 | `tooltip` + `activeIndex` / `defaultActiveIndex` / `onActiveIndexChange`，仅 `layout='default'` ；稀疏轴文字时用 `tooltipCategories` 给提示框完整分类名 |
| 折线铺满宽度（稿外补充） | `edgeToEdge`，仅 `layout='default'` |
| 水平参考线（稿外补充） | `referenceLines={[{ value, color, showValue? }]}`，虚线，`showValue` 在 y 轴标出数值，仅 `layout='default'` |

- 数据：`categories` 与每个 `series[].data` 等长。密集数据里不需要显示文字的位置传空字符串。
- 卡片宽度由父容器决定，高度默认 `320`。
- 与稿的有意差异：图例在剩余宽度内居中且放不下会折行；y 轴刻度按数据取整齐步长，可用 `yMax` 固定上限。

## 验证流程
1. `pnpm --filter @kone/mobile-design-system typecheck`、`pnpm run typecheck`、`pnpm run build:web`。
2. 视觉对照：临时让 `App()` 返回一个画廊组件，渲染全部形态的亮色和暗色，`pnpm run build:web` 后用无头 Chrome 截图（窗口宽度取 1200 以上，不受 375 限制）与 Figma 截图对照。
3. 验证完删除画廊，用事先备份的 `App.tsx` 还原，并用 `git status` 确认。
