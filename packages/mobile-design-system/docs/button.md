## Button

### 当前结构摘要

- Button 的 `variant` 包含 `base`、`outline`、`dashed`、`text`、`ghost`；`theme` 包含 `primary`、`light`、`default`、`danger`。`text` 与 `ghost` 未定义 `light` 主题，不得开放该组合。
- 尺寸包含 `large`（48 高）、`medium`（40 高）、`small`（32 高）和 `extraSmall`（28 高）。`large`、`medium` 使用 `H7 16/Semibold`，`small`、`extraSmall` 使用 `Body 14/Medium`。
- 文本按钮使用 `rectangle` 或 `round`；`rectangle` 使用 `radius/radius-medium`，圆形语义使用 `radius/radius-circle`。仅图标按钮使用 `square` 或 `circle`，不得混用两组形状。
- 内容组合包含纯文本、`prefixIcon`、`suffixIcon`、前后双图标和 `singleIcon`；另有 Loading、Block Button 与 Button Group 示例。
- 交互状态包含 Normal、Press/Active、Disabled，对应组件属性为 `press` 与 `disabled`。Loading 示例为 `medium` 高度 40、图标 `20×20`、图标与文字间距 4。
- Block Button 表示占满父容器可用宽度；Figma 中的 375 宽示例是展示基准而非组件固定宽度。Button Group 示例为两个等宽按钮、间距 16，同样不得硬编码总宽 375。

### 组件规则

- IMPORTANT：项目中的按钮必须复用统一 Button 组件及 Figma 已定义的 variant、theme、size、shape、内容和状态，不得为不同业务场景复制按钮结构或在页面内重画按钮。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24317:5233` 读取最新定义；本摘要不能替代 Figma 中的尺寸、间距、圆角、排版、颜色和状态 token。
- 组件 API 应围绕 `variant`、`theme`、`size`、`shape`、`prefixIcon`、`suffixIcon`、`singleIcon`、`loading`、`disabled` 和 `block` 建模，并以类型或运行时校验阻止 Figma 未定义的组合。
- 普通文本按钮仅可使用 `rectangle` / `round`，仅图标按钮仅可使用 `square` / `circle`；`singleIcon` 不得同时渲染文本、prefix 或 suffix 内容，`text` / `ghost` 不得使用 `light` 主题。
- Normal、Press/Active、Disabled 必须映射到对应语义 token。Press/Active 是真实按压交互产生的瞬时状态，不应要求业务调用方长期手动设置；不得用透明度临时推导状态颜色。
- `large` 高 48，水平/垂直内边距为 20/12；`medium` 高 40，内边距为 16/8；`small` 高 32，内边距为 12/5；`extraSmall` 高 28，内边距为 8/3。不得通过整体缩放或临时改字号生成尺寸变体。
- `large`、`medium` 使用完整 `H7 16/Semibold` token；`small`、`extraSmall` 使用完整 `Body 14/Medium` token。不得拆配字号、字重和行高。
- 背景、边框、文字及 Normal/Active/Disabled 状态必须使用 `Color/brand/*`、`Color/error/*`、`Color/grey/*` 和 `text/*` 语义 token；圆角必须使用 `radius/radius-medium` 或 `radius/radius-circle`，不得在组件内硬编码颜色或自行派生状态值。
- `outline` / `dashed` 的边框样式、`text` / `ghost` 的背景与内容颜色必须逐一按 Figma 对应 theme 和状态解析；不得因单个代表实例读取失败而类推或臆造未确认值。
- 按钮图标必须来自 Icon 规范并保持设计中的方向、outline/filled、viewBox 与比例；不得使用字符、手绘图标、占位图或为已有图标引入第三方 icon package。
- Loading 必须保留可读动作标签并阻止重复提交；加载图形仅作装饰并从无障碍树隐藏。不得仅用替换文字、降低透明度或未定义动画模拟加载态。
- Block Button 应填满父容器可用宽度；非 Block 按内容自然计算宽度。Button Group 应由布局容器负责等宽分配和 Figma 定义的 16 间距，不得把示例中的 375 作为按钮或组的固定宽度。
- Button Group 中每个按钮仍须使用统一 Button 组件；按钮顺序、主次关系、theme 与横向/纵向布局必须以对应业务设计稿为准，不得只依据按钮数量猜测。

### 可访问性与交互

- Button 必须暴露为按钮角色并提供明确、可读的名称；仅图标按钮必须由调用方显式提供 accessibility label，不得依赖图形本身传达操作。
- Disabled 状态不得触发回调，并应同时向辅助技术暴露不可用状态；Loading 期间应暴露忙碌状态并阻止重复触发。
- 图标与 Loading 图形等装饰元素应从无障碍树隐藏，避免与按钮名称重复朗读；有独立状态含义时应把该含义合并到按钮的可读标签或状态说明。
- 视觉高度不等于触控热区，尤其 `small`、`extraSmall` 及仅图标按钮必须由外层交互控件提供足够的触控区域，且不得改变视觉尺寸和相邻按钮间距。
- Normal、Press/Active、Disabled 和 Loading 的区别不得仅依赖颜色；应结合可操作性、可访问状态及加载说明表达。

### React Native / Expo 实现约束

- 使用单一 `Pressable` Button 组件统一渲染所有合法组合；通过 `Pressable` 的 `pressed` 状态映射 Figma Active token，不要为 variant、theme 或 size 复制 JSX，也不要把 `press` 暴露为业务长期受控状态。
- 使用判别联合或等价类型约束内容与形状：文本内容对应 `rectangle` / `round`，仅图标内容对应 `square` / `circle`，并排除 `text` / `ghost` 与 `light` 主题等无效组合。
- `disabled || loading` 时必须屏蔽 `onPress`；异步回调的 loading 状态由调用方受控，组件只负责一致的视觉、交互与无障碍语义。
- `block` 应使用父容器宽度语义（如 `alignSelf: 'stretch'`），Button Group 使用 flex 布局、稳定 key 和设计定义的 gap；不得依赖固定屏幕坐标或把 375 写入组件样式。
- Loading 图形与按钮图标继续使用项目 SVG 与 `react-native-svg` 资产模式，并复用 Figma 指定资源；不得引入仅适用于 Web 的 icon font、CSS spinner 或 Tailwind 实现。
- 需适配动态字体和长文案；不得为避免换行而任意压缩字号、整体缩放按钮或破坏最小触控热区。长文案的截断、换行及 Button Group 布局若 Figma 未定义，应先向用户确认。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24317:5233` 获取 Button 最新组件结构、变量与截图。
2. 确认 `variant`、`theme`、`size`、`shape`、图标组合及 Normal/Press/Disabled 状态，并排除无效组合。
3. 确认是否为 Loading、Block Button、Button Group 或仅图标按钮，并核对对应宽度、间距、触控与可访问要求。
4. 将排版、颜色、圆角和图标映射到项目已有语义 token 与 SVG 资产；缺失定义时先回到 Figma 核实，不得自行补值。
5. 对照 Figma 验证四档高度与内边距、所有 variant/theme/state、图标位置、Loading、Block/Group 布局及无障碍行为。

### 项目实现现状

包内实现为 `src/components/Button.tsx`。Figma 组件集共 2160 个已发布变体，当前代码只覆盖已读取确认的子集，**不要假设上方结构摘要描述的能力都已可用**：

| 轴 | Figma 定义 | 代码已实现 |
| --- | --- | --- |
| `variant` | base / outline / dashed / text / ghost | 仅 `base` |
| `theme` | primary / light / default / danger | `primary` / `light` / `default` |
| `size` | large 48 / medium 40 / small 32 / extraSmall 28 | `extraSmall` / `medium` / `large`（`large` 仅文本形态） |
| `shape` | rectangle / round / square / circle | `rectangle` / `round` / `square` |
| 内容 | 纯文本 / prefixIcon / suffixIcon / 双图标 / singleIcon | 纯文本、`singleIcon` |
| 状态 | Normal / Press / Disabled / Loading | Normal / Press / Disabled |
| 其他 | Block、Button Group | `block` |

- `theme=default` 的三态取自节点 `26544:4027`（常态）、`26561:4373`（按压）、`26561:4531`（禁用）：底色 `background.component` → `background.componentActive` → `background.component`，前景 `text.primary` → `text.primary` → `text.disabled`。
- 两档尺寸的几何与排版：`medium` 为高 `40`、内边距 `16/8`、`shape=square` 时 `40×40` 配 `20×20` 图标槽、排版 `H7 16/Semibold`（节点 `26626:6269`）；`extraSmall` 为高 `28`、内边距 `8/3`、`shape=square` 时 `28×28` 配 `18×18` 图标槽、排版 `Body 14/Medium`（节点 `26544:4044` / `26544:4056`）。排版随尺寸切换，不得固定为单一 token。
- 内容与形状已用判别联合绑定：文本按钮只接受 `rectangle` / `round`，仅图标按钮只接受 `square` 且强制要求 `accessibilityLabel`。
- `size=large` 的文本形态已开放：高 `48`、内边距 `20/12`、排版 `H7 16/Semibold`，读取于 Calendar footer 的 Button 实例（节点 `27205:15150`），与 Button 规范页摘要一致。该尺寸的 `shape=square` 图标槽尚未读取，因此 `componentTokens.button.sizes.large` 不提供 `squareSize` / `iconSize`，props 的判别联合也阻止 `large` + 仅图标的组合。
- `size=small`（高 `32`、内边距 `12/5`）尚未从 Figma 逐一核实图标尺寸与状态值，故未开放。新增尺寸前必须先读取对应节点。
- 仅图标按钮的 `28×28` / `40×40` 均小于 44 的推荐触控尺寸。该尺寸由 Figma 指定，组件未自行加 `hitSlop`；若放在密集布局中，调用方需自行评估热区。
