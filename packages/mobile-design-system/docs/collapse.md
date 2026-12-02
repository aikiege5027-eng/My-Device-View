## Collapse / CollapseGroup

### 当前结构摘要

- 权威入口为节点 `24386:5265`；Collapse 主组件集为 `27716:30544`，CollapseGroup 组件集为 `27740:32816`。设计说明为「可以折叠/展开的内容区域」。
- Collapse 有 4 个 variant 轴：`expand`（展开）、`header right content`（右侧操作说明）、`disabled`、`expandicon`（是否显示 chevron），共 16 个变体，全部已读取。
- CollapseGroup 有 `theme=default/card` 与 `count=2/3/4/5` 两个轴，共 8 个变体。`card` 使用 `radius/radius-large` 并裁切子面板圆角，`default` 为通栏样式且无圆角。
- Figma 另在 Type 章节给出三种用法：`Basic 基础折叠面板`、`with Operation Instructions 带操作说明`、`Accordion 手风琴式`；Style 章节给出 `Block Style 通栏样式`（375 通栏）与 `Card Style 卡片样式`（375 画布内 343 宽、左右 16 外边距）。`375` / `343` 是展示基准，不是组件固定宽度。
- 面板容器使用 `Color/grey/bg-color-container`，左内边距 `16`。`expandicon=true` 时右内边距 `16` 由 Operation 槽承担，`expandicon=false` 时由 header 行本身承担；展开内容区始终自行承担右内边距 `16`。
- header 行为横向 auto layout，`itemSpacing=4`、`items-center`、上下内边距 `16`，因此单行标题的基准高度为 `24 + 16 × 2 = 56`；底部有 `0.5` 分割线，颜色为 `Color/grey/component-stroke`。
- 标题使用 `H7 16/24 Regular` 与 `text/text-color-primary`，占据剩余宽度并按内容换行（`word-break`），未定义省略号方案。操作说明使用同一 `H7 16/24 Regular`、`text/text-color-placeholder`，不换行且不参与收缩。
- chevron 为 `chevron-down`，基准 `24×24`，颜色绑定 `text/text-color-placeholder`；`expand=true` 时旋转 `180°` 指向上方（Figma 中分别用 `rotate-180` 与垂直翻转表达，视觉结果一致）。
- 展开内容区图层名为 `自定义内容`：容器沿用容器背景色、左内边距 `16` 与底部 `0.5` 分割线，内部上下内边距 `16`、右内边距 `16`，文本使用 `Body 14/22 Regular` 与 `text/text-color-primary`。在 `375` 基准下正文可用宽度为 `343`，展开态整体高度示例为 `198`（header `56` + 内容 `142`）。
- `disabled=true` 时标题、操作说明、正文统一使用 `text/text-color-disabled`，chevron 同样解析为 `text/text-color-disabled`；容器背景与分割线不变。
- 每个面板（含展开内容区）都保留自身底部分割线，组内最后一个面板同样有分割线，这是当前 Figma 的显式定义，不得为「视觉更干净」而移除。
- 当前节点未定义展开/收起动画、按压态、hover 态、focus 态、header 图标槽、多级嵌套折叠、右侧自定义控件（如开关、按钮）以及标题长文案的省略方案。

### 组件规则

- IMPORTANT：项目中的折叠内容必须复用统一 Collapse / CollapseGroup，不得在详情页、表单或列表中各自用 `Pressable` + `Text` + chevron 拼出折叠行。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5265` 读取最新定义；本摘要不能替代 Figma 中的间距、排版、颜色和 variant 组合。
- Collapse API 应围绕 `expanded`、`actionText`、`disabled`、`expandIcon`、`title` 和内容槽建模，四个 variant 轴一一对应，不得新增 Figma 未定义的 variant 或 theme。
- 展开状态必须受控，由调用方持有；组件不得在调用方不知情的情况下保存或推导展开状态。`disabled` 时不触发切换回调。
- 内容只能通过「默认文本」或「自定义内容槽」二选一提供，类型上必须互斥；自定义内容不得绕过内容区的左右 `16`、上下 `16` 内边距与底部分割线结构。
- `expandicon=false` 表示不显示 chevron，但面板仍可展开；此时右内边距必须回到 header 行本身，不得保留空的 Operation 槽或让操作说明贴边。
- 操作说明是文本说明，不是第二个操作入口。它不得渲染为按钮、不得承载独立点击行为，也不得替代 chevron 表达展开方向。
- 标题、操作说明、正文、chevron 与分割线必须成套使用对应 Typography 与 Color 语义 token，`disabled` 必须使用 `text/text-color-disabled`，不得通过 opacity 派生禁用态。chevron 必须复用包内 `src/icons.tsx` 的 `ChevronDownIcon` 并通过 `currentColor` 继承 token。
- CollapseGroup 必须由带稳定 `id` 的 items 数据驱动，受控展开集合按 `id` 索引；不得使用数组下标作为标识。组级 `disabled` 与项级 `disabled` 合并，禁用项不得改变展开集合。
- `theme=card` 只改变容器圆角与裁切，不得同时修改面板内边距、分割线或排版；卡片左右外边距属于页面布局职责，组件本身填满父容器可用宽度。
- Figma 当前只定义 2–5 个面板的组；数量超出该范围时应先回到设计确认，实现层在 `__DEV__` 下告警。
- 手风琴式只改变「同一时间最多展开一个面板」的展开集合计算，不引入任何新的视觉状态；单个面板的样式必须与基础折叠面板完全一致。
- 组内最后一个面板保留底部分割线；`card` 主题下由容器裁切圆角，不得改为「最后一项去掉分割线」等 Figma 未定义的处理。
- 展开动画、按压态、hover / focus 态、header 图标、嵌套折叠和标题省略方案未在 Figma 定义，不得自行补值；需要时先读取对应设计或补充设计系统定义。

### 可访问性与交互

- header 必须暴露为按钮并具有可读名称，默认取标题文案；语义不清时由调用方提供明确的 accessibility label 与 hint。
- 展开与收起必须通过 `expanded` 可访问状态表达，不得只依赖 chevron 方向或分割线位置；`disabled` 必须同时向辅助技术暴露不可用状态并阻止回调。
- chevron 属于装饰元素，必须从无障碍树中隐藏，避免与按钮名称重复朗读。
- 展开内容必须紧随对应 header 出现在阅读顺序中；收起时内容不渲染，不得只用视觉隐藏留在无障碍树里。
- header 基准高度 `56` 已满足平台最小触控尺寸，但整行必须都可点击；不得只把 chevron 或标题作为热区。
- CollapseGroup 中每个面板必须保持独立可聚焦，不得把整组压成一个无法逐项操作的可访问元素。手风琴式收起其他面板时，焦点应留在被操作的 header 上。
- 自定义内容中的可交互元素由调用方负责语义和触控范围；`disabled` 时其内容的禁用表达同样由调用方处理，组件只统一默认文本的禁用色。

### React Native / Expo 实现约束

- header 使用单一 `Pressable` 渲染，标题、操作说明与 Operation 槽位于同一横向布局流；不要为 16 个变体或 2–5 个面板复制 JSX，也不得用绝对坐标还原 `375` / `343` 示例。
- 尺寸、内边距、图标尺寸与分割线宽度从 `componentTokens.collapse` 读取，颜色与排版只引用语义 token，卡片圆角引用 `radiusTokens.large`。
- 标题使用 `flex: 1` + `minWidth: 0` 参与收缩并允许换行，操作说明与 Operation 槽保持 `flexShrink: 0`；不得让 chevron 被长标题挤出可视区域。
- chevron 展开态通过 `transform: rotate('180deg')` 表达，旋转包裹在独立 View 中，不改变 Operation 槽的布局与右内边距。
- `0.5` 分割线使用 `borderBottomWidth`，因此会在布局高度上叠加 `0.5`（与 Checkbox 内容区一致）。基准 `56` / `198` 用于视觉验收，不应写死面板高度。
- 面板与组均使用 `alignSelf: 'stretch'` 填满父容器可用宽度；`card` 主题在组容器上设置 `overflow: 'hidden'` 与圆角，由容器裁切首尾面板的直角。
- 展开切换目前不带动画。若后续设计补充动效，应在统一组件内实现，不得由业务页面各自用 `LayoutAnimation` 或自定义高度动画覆盖。
- 内容区高度必须由内容与动态字体自然计算；不得为容纳长文案缩小字号、整体缩放或裁切内容。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5265` 获取最新结构、变量与截图；必要时继续读取组件集 `27716:30544` 与 `27740:32816`。
2. 确认本次使用的用法（基础、带操作说明、手风琴式）与样式（通栏、卡片），以及每个面板的稳定 id、标题、内容与禁用状态。
3. 确认 `expand`、`header right content`、`disabled`、`expandicon` 四个轴的取值，并排除设计未定义的组合与状态。
4. 将排版、颜色、chevron、圆角与分割线映射到项目已有语义 token 与包内 `ChevronDownIcon`；缺失定义时先回到 Figma 核实，不得自行补值。
5. 对照 Figma 验证 `56` header 高度、`16` 左右内边距、`4` header 间距、`24` chevron 与旋转方向、`0.5` 分割线、`142` 内容区高度、`343` 正文宽度、禁用态全部文本色、卡片 `8` 圆角，以及触控热区与无障碍状态。

### 项目实现现状

- 统一实现为 `src/components/Collapse.tsx`，导出 `Collapse` 与 `CollapseGroup`；尺寸与间距来自 `componentTokens.collapse`，chevron 来自 `src/icons.tsx` 的 `ChevronDownIcon`。
- 内容槽通过判别联合互斥：`children` 与 `contentText` 只能二选一；`CollapseGroupItem` 的 `content` 与 `contentText` 同样互斥。
- 展开状态受控：`Collapse` 使用 `expanded` + `onToggle`，`CollapseGroup` 使用 `value`（展开 id 集合）+ `onChange`，均不在组件内持久化业务状态。
- `CollapseGroup` 的 `accordion` 只改变展开集合计算（展开时返回单个 id，收起时返回空集合），不引入新视觉状态；items 数量不在 2–5 之间时在 `__DEV__` 下 `console.warn`。
- `theme=card` 通过 `overflow: 'hidden'` + `radiusTokens.large` 实现；卡片左右外边距由页面布局负责，组件本身 `alignSelf: 'stretch'`。
- 分割线的缩进由「边框画在哪个元素上」决定：`borderBottomWidth` 的边框盒不会被元素自身的内边距缩进。header 分割线画在 header 行上、左缩进来自父级 `surface` 的内边距，而右内边距落在 Operation 槽内部，因此表现为左缩进、右通栏；内容区分割线与左内边距同在 `content` 上，因此左右均为通栏。这是当前实现与 Figma 基准的一致状态，不要为个别页面的缩进偏好改动它。
- 已知设计缺口，扩展前必须先回到 Figma 核实：展开/收起动画、按压态、hover / focus 态、header 图标槽、右侧自定义控件、嵌套折叠与标题长文案省略方案。
