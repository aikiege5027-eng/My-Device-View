## 数据可视化 / LineChart
### 当前结构摘要
- 权威入口为 `折线图 LineChart`（`202:2`），内含 Light、Dark 两个画板，各 12 种折线图：基础、基础平滑、基础面积、基础平滑面积、堆叠、堆叠平滑、堆叠面积、堆叠平滑面积、区域高亮、X 轴对称、上下 X 轴、阶梯。每种在两个画板中是同一个主组件 `折线图_LineChart`，卡片 `500×320`，圆角 `12`，内边距 `14 / 28 / 28`（对称版式底部 `16`，上下 X 轴版式 `14`）。
- 变量来自 `Theme/*`、`Text/*`、`Axes/*`。Light：背景 `#FFFFFF`、标题 `#141414`、副标题与轴文字 `#727272`、网格线 `#DDDDDD`、轴线 `#727272`、提示框底 `#FFFFFF`。Dark：背景 `#141414`、标题 `#FFFFFF`、副标题与轴文字 `#D0D0D0`、网格线 `#4F4F4F`、轴线 `#D0D0D0`、提示框底 `#2B2B2B`。十字准线与区域高亮边线两套都是 `#A1B9FB`。
- 系列色只定义了 3 个：`Theme/Categorical/color-1..3` = `#4373F7`、`#0DD2E1`、`#FFCB49`。折线线宽 `2`，标记点为半径 `2.92`、描边 `1.5` 的空心圆（填充为卡片底色）。面积填充为系列色 `20%` 透明度；上下 X 轴版式为 `80%`。
- 标题 `H7 16/Semibold`（16/24），副标题 `Foot 12/Regular`（12/20），轴数字与图例 `12`、字间距 `0.6`；X 轴对称版式的轴数字为 `10`、字间距 `0.5`。
- 提示框：圆角 `8`、内边距 `12`、阴影 `1 1 3 rgba(0,0,0,0.23)`；左列为分类名与带系列色圆点的图例名，右列为数值（12 Medium）。
- 阶梯折线在稿中为 step-before：先在上一个点的 x 处竖直变化，再水平走到当前点。
### 组件规则
- IMPORTANT：折线图统一使用 `LineChart`，不得在业务页面里用 `Svg` 自行拼折线、网格或图例，也不得把 Figma 导出的 SVG 当图表素材（它们是写死的示例数据）。
- 12 种形态由正交 props 组合得到，不拆成 12 个组件：`curve`（`linear` / `smooth` / `step`）、`area`、`stacked`、`highlight`、`layout`（`default` / `mirror` / `opposed`）。Light / Dark 由 `theme` 决定。
- 数据通过 `categories` + `series[].data` 传入。堆叠时 `series[0]` 在最上层，与稿中图例 A 在最上方一致。`mirror` 与 `opposed` 必须恰好 2 个系列：`series[0]` 在下，`series[1]` 在上。
- 颜色、间距、字号只从 `chartTokens` 读取。超过 3 个系列时调用方显式传入 `series[].color`，组件不自行补色。
- 数据提示框通过 `tooltip` 开启，`activeIndex` / `defaultActiveIndex` / `onActiveIndexChange` 控制当前分类，仅 `layout=default` 生效。稿中没有未触摸态之外的提示框动效定义，组件不加动画。
- 密集数据的 x 轴文字传了空字符串时，用 `tooltipCategories`（与 `categories` 等长）给提示框提供每个点的完整分类名。
### 与 Figma 稿的有意差异
- 图例在稿中相对整行居中；组件按标题之外的剩余宽度居中，标题与图例放不下时图例折到下一行。原因是稿为 `500` 宽，移动端卡片通常只有 `343` 宽，居中会压住标题。
- 轴刻度按数据取 `1 / 2 / 5 × 10^n` 的整齐步长，网格线固定 5 条（对称版式 4 条），不沿用稿中写死的 `50 / 100 / 150 / 200 / 250`。可用 `yMax` 固定上限。
- `edgeToEdge`（仅 `layout=default`）：首尾点贴到网格左右边缘（内缩一个标记点半径），折线横向铺满；首 / 末 x 轴文字改为左 / 右对齐。稿中只有内缩版式，这是应设备详情卡片需求补充的形态。
- `referenceLines`（仅 `layout=default`）：水平参考线，`[{ value, color }]`，与网格线同样的虚线与线宽，画在网格之上、折线之下；`showValue` 在 y 轴数字列用线色标出该数值。稿中没有参考线，颜色由调用方传语义 token（如阈值线用 `error.default`）。
- 稿中 X 轴分类顺序为 AAA、BBB、CCC、EEE、DDD，应为设计稿笔误，组件不处理分类顺序，由调用方传入。
### 可访问性与交互
- 图表整体是一个 `image` 元素，标签默认由标题、副标题、系列名与（不超过 12 个点时的）全部数据值拼成，可用 `accessibilityLabel` 覆盖。轴文字、图例、提示框不单独进入无障碍树。
- 稿未定义键盘 / 读屏下切换数据点的方式，因此提示框目前只支持触摸与鼠标，属于待补齐的缺口。
### React Native / Expo 实现约束
- 图形用 `react-native-svg` 按数据实时绘制，轴文字与提示框用原生 `Text` / `View`，随系统字体渲染；路径生成在 `src/charts/chartGeometry.ts`，不依赖 React，后续柱状图、面积图可复用。
- 画布宽高由 `onLayout` 测得，卡片宽度由父容器决定、高度默认 `320`（`height` 可改）。
### Figma 读取与实现流程
1. 使用 file key `f4nG73gc9qgxn2vwk0GElY` 与节点 `202:2` 读取最新结构与变量；`get_design_context` 需带 `sessionId`（先 `create_session`），不带时会报 “nothing selected”。
2. 变量取 Light `212:8227`、Dark `2456:16642` 的 `get_variable_defs`。
3. 对照 Figma 验证：线宽、标记点、面积透明度、网格与轴线颜色、提示框尺寸与阴影、两套主题。
### 项目实现现状
- `src/charts/LineChart.tsx` 已实现全部 12 种形态与 Light / Dark，对照 Figma 截图逐项核对过。
- 未实现：提示框在 `mirror` / `opposed` 版式下的形态（稿中没有）、图例点击显隐系列（稿中没有）、负值（稿中没有）。
