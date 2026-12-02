## Fab

### 当前结构摘要

- 权威入口为规范页 `24385:5234`，组件集为 `26616:6104`，共 64 个已发布变体：`size`（`large` / `medium` / `small` / `extraSmall`）× `theme`（`primary` / `light` / `default` / `danger`）× `shape`（`circle` / `square` / `round` / `rectangle`）× `text`（`false` / `true`）。
- 规范页按用途划分为 `Icon Fab 纯图标悬浮按钮` 与 `Icon Fab with Text 图标加文字悬浮按钮` 两种类型，另有 `Fab Theme` / `Fab Shape` / `Fab Size` 三组轴示意。
- `shape` 与 `text` 严格配对：`text=false` 只用 `circle`（`radius/radius-circle`）或 `square`（`radius/radius-medium`）；`text=true` 只用 `round`（`radius/radius-circle`）或 `rectangle`（`radius/radius-medium`）。两组形状不得混用。
- 所有变体都有图标，`text=true` 时为「图标 + 文案」，auto layout 间距 `4`，内容双向居中。Figma 中的 `add` 是可替换实例，属于内容而不是组件本身。
- `text=false` 为固定边长的方形盒子：`large` `48`、`medium` `40`、`small` `32`、`extraSmall` `28`，图标分别为 `24` / `20` / `18` / `18`。`small` 与 `extraSmall` 的节点上仍留着 `10` 内边距，加上 `18` 图标会超过固定边长，被 `overflow-clip` 和居中对齐抵消，因此实现只需固定边长 + 居中，不要再叠加该内边距。
- `text=true` 的高度由内边距与行高得出：`large` 内边距 `20/12` + 行高 `24` = `48`；`medium` `16/8` + `24` = `40`；`small` `12/5` + `22` = `32`；`extraSmall` `8/3` + `22` = `28`。
- 排版随尺寸切换，与 Button 一致：`large` / `medium` 用 `H7 16/Semibold`，`small` / `extraSmall` 用 `Body 14/Medium`。
- 底色按主题取 `Color/brand/brand-color`（primary）、`Color/brand/brand-color-light`（light）、`Color/grey/component-stroke`（default）、`Color/error/error-color`（danger）。前景（图标与文案同色）取 `text/text-color-white`（primary、danger）、`text/text-color-brand`（light）、`text/text-color-primary`（default）。
- 64 个变体共用同一组阴影 `Light/Shadow/2`：`0 4 10 rgba(0,0,0,0.1)`，spread `0`。
- 该节点只定义按钮本体，没有定义按压态、hover 态、禁用态、loading 态，也没有定义按钮在页面中的吸附位置、与底部操作区 / 标签栏的避让关系、展开型 Fab 菜单或拖拽行为。

### 组件规则

- IMPORTANT：项目中的悬浮按钮必须复用统一 Fab 及 Figma 已定义的 size、theme、shape 和内容组合，不得在业务页面自行拼出圆形按钮、阴影和图标槽。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24385:5234` 读取最新定义；本摘要不能替代 Figma 中的尺寸、内边距、圆角、排版、颜色和阴影 token。
- 组件 API 应围绕 `size`、`theme`、`shape`、图标槽和可选文案建模，并以类型约束把 `circle` / `square` 绑定到纯图标形态、`round` / `rectangle` 绑定到带文案形态。
- 纯图标形态没有可读文字，必须由调用方显式提供可访问名称；不得依赖图形本身传达操作。
- 四档尺寸的几何必须按 Figma 分别取值，不得通过整体缩放或临时改字号派生；排版必须随尺寸成套切换，不得固定为单一 token。
- 底色、前景色与圆角必须使用语义 token；阴影必须复用集中式 Fab 阴影 token，不得在业务页面另写一组 shadow 参数。
- 图标必须来自 Icon 规范并保持设计中的方向、outline/filled 与比例；图标颜色必须跟随当前主题前景色，不得写死黑白。
- Figma 未定义按压、禁用和 loading 状态，这些状态不得自行补值。需要防重复提交或异步反馈时应先读取对应设计或补充设计系统定义。
- Fab 在页面中的位置不属于组件职责。吸附边距、与底部标签栏 / 按钮操作区和安全区的避让由页面布局负责，组件不得内置绝对定位。
- `small` 与 `extraSmall` 的 `32` / `28` 小于 44 的推荐触控尺寸。该尺寸由 Figma 指定，组件不自行加 `hitSlop`；放在密集布局中时调用方需自行评估热区。

### 可访问性与交互

- Fab 必须暴露为按钮角色并提供明确、可读的名称；纯图标形态的名称由调用方提供，带文案形态默认取文案。
- 图标属于装饰元素，必须从无障碍树中隐藏，避免与按钮名称重复朗读。
- Fab 浮在内容之上，不得遮挡列表最后一项、键盘或系统手势区域；页面应为其预留底部留白。
- Fab 在阅读顺序中的位置应可预期，不得因绝对定位让辅助技术跳过页面主内容或重复朗读。
- 主题差异不得仅依赖颜色表达语义，`danger` 等破坏性操作应在名称或确认流程中说明后果。
- 动态字体下带文案形态应保持文案完整可读；长文案的截断或换行方案 Figma 未定义，需要时先向用户确认。

### React Native / Expo 实现约束

- 使用单一 `Pressable` 渲染所有合法组合；不要为四档尺寸、四种主题或两种形态复制 JSX。
- 尺寸、内边距、图标槽、圆角与阴影从 `componentTokens.fab` 读取，颜色与排版只引用语义 token。
- 阴影用 `shadowColor` / `shadowOffset` / `shadowOpacity` / `shadowRadius` 表达，并提供 `elevation` 作为 Android 近似；两端取值都来自同一组 token。
- 图标槽通过接收当前主题前景色与该尺寸图标槽尺寸的 render prop 提供，避免调用方重复维护「主题 → 前景色」和「尺寸 → 图标尺寸」两张映射表。
- 纯图标形态使用固定宽高 + 内容居中，不要叠加 Figma 在 `small` / `extraSmall` 上残留的 `10` 内边距。
- 页面侧用绝对定位把 Fab 放到目标位置，并把底部偏移叠加到安全区之上；不得把该偏移写进组件样式。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24385:5234` 获取 Fab 最新结构、变量与截图；必要时继续读取组件集 `26616:6104`。
2. 确认 `size`、`theme`、是否带文案及对应 `shape`，并排除 `circle` + 文案、`round` + 纯图标等无效组合。
3. 确认图标来源与可访问名称，以及该页面是否存在底部标签栏、按钮操作区或键盘需要避让。
4. 将尺寸、内边距、排版、颜色、圆角和阴影映射到项目已有 token 与图标资产；缺失定义时先回到 Figma 核实，不得自行补值。
5. 对照 Figma 验证四档尺寸、四种主题、两组形状、图标与文案间距、阴影，以及触控热区与无障碍名称。

### 项目实现现状

- 统一实现为 `src/components/Fab.tsx`，尺寸与阴影来自 `componentTokens.fab`。四个轴的 64 个组合均已实现。
- 内容与形状已用判别联合绑定：纯图标形态只接受 `circle` / `square` 且强制要求 `accessibilityLabel`，带文案形态只接受 `round` / `rectangle`。
- 已知设计缺口，扩展前必须先回到 Figma 核实：按压 / hover / 禁用 / loading 态、页面吸附位置与避让规则、展开型 Fab 菜单、拖拽，以及带文案形态的长文案方案。
