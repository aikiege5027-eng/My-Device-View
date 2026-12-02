## SideBar

### 当前结构摘要

- 权威入口为规范页 `24787:18812`，主组件集为 `27264:20884`，行组件集为 `item/line` `24787:18927` 与 `item/tag` `27264:20748`。
- 主组件集有 `theme`（`line` / `tag`）和 `icon`（`false` / `true`）两个轴，共 4 个变体。两个 item 组件集各有 `select` × `badge` × `icon` × `disable` 四个轴、各 12 个已发布变体——`select=true` 不与 `disable=true` 组合，因此选中态没有禁用形态。
- 规范页按用途划分为 `Basic SideBar 基础侧边栏`、`SideBar with Icon 带图标侧边栏`、`SideBar with Badge 带徽标侧边栏` 三种类型，`SideBar Tag Theme 选项卡标签样式` 一种样式，以及 `Default` / `Select` / `Disable` 三种状态。
- 容器为纵向 auto layout，基准宽 `103`，底色 `Color/grey/bg-color-component`，`overflow-clip`。组件集中的 `667` 是 `375×667` 展示画布的高度，不是容器固定高度；行之间没有 gap。
- 两种 theme 的行基准高度都是 `56`。`item/line` 为 `16` 行内边距 + `24` 行高；`item/tag` 为外层 `8` 内边距套内层 `8` 内边距，内层 tag 高 `40`、圆角 `radius/radius-medium`。
- 文案统一 `16`：未选中为 `H7 16/Regular` + `text/text-color-primary`，选中为 `H7 16/Semibold` + `Color/brand/brand-color`，禁用为 `H7 16/Regular` + `text/text-color-disabled`。`icon=true` 时 `20×20` 图标槽与文案间距 `2`，图标颜色随同一套状态前景色变化。
- `theme=line` 的选中行底色为 `Color/grey/bg-color-container`，并在左边缘垂直居中叠一条 `3×14` 的品牌色胶囊指示条；`theme=tag` 的选中行只有内缩的白色圆角 tag，没有指示条。
- `theme=line` 的选中行另有 `suffix` / `prefix` 两个 `9×9` 的白色反向圆角缺口，位于行右边缘的上方和下方（`left=94`、`top=-9` 与 `top=56`），作用是把侧边栏底色在选中块上下切出 `9` 的圆角，使白色选中块与右侧内容面板连成一片。因此该 theme 假定侧边栏右侧紧贴 `bg-color-container` 的内容面板。
- `badge=true` 时在文案尾端的 `0` 尺寸锚点上叠一个 `8` 直径的 `Color/error/error-color` 圆点，Figma 为 `left:calc(50%+4)` / `top:calc(50%-8)` 搭配 `-translate-1/2`，在 0 尺寸锚点上折算为 `0 / -12`。
- 该节点只定义分类列本身，未定义右侧内容区、按压 / hover 态、分类数量超出可视高度后的滚动行为、分组标题、折叠或二级分类。

### 组件规则

- IMPORTANT：项目中的纵向分类导航必须复用统一 SideBar，不得在帮助中心、筛选页等各自用 `View` + `Text` 拼出分类列、选中底色和指示条。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24787:18812` 读取最新定义；本摘要不能替代 Figma 中的尺寸、排版、颜色、缺口几何和状态组合。
- 组件 API 应围绕稳定的 `items` 数据、受控选中值、`theme` 和每项的 `badge` / `disabled` / 图标槽建模，并阻止 Figma 未定义的组合。
- 每项必须提供稳定 `id` 与稳定 `value`，不得使用数组下标或显示文案兼作标识；选中值由调用方受控，组件不得自行保存业务选中状态。
- `icon` 在 Figma 是侧边栏级变体，同一侧边栏应整列带图标或整列不带。实现层允许按项提供图标槽，但出现「部分项带图标」时必须在 `__DEV__` 下告警。
- `select=true` 不得与 `disable=true` 组合；禁用项不得触发选中回调，也不得改变受控值。
- 行高应由内边距与 `24` 行高自然得到 `56`，长文案换行后自然增高；不得按 `56` 写死行高，也不得为容纳文案缩小字号或整体缩放。
- 未选中、选中、禁用必须成套使用对应 Typography 与 Color 语义 token；不得用 opacity、临时加粗或手写颜色推导状态。
- `theme=line` 的指示条与两个反向圆角缺口由组件统一渲染，缺口填充色必须取内容面板底色 token；不得用字符、边框或裁剪图片模拟，也不得在业务页面另画一遍。
- 徽标只表达「有未读 / 有更新」，不承载数量；需要数量角标时应先读取 `Badge 徽标` 的独立权威节点，不得在 SideBar 内自行扩展。
- `103` 与 `667` 是展示基准。宽度按 Figma 固定，高度必须由父容器和安全区决定；不得用整屏绝对坐标还原示例。
- 右侧内容区不属于本组件。内容的排版、滚动和空状态由调用方按业务设计稿实现，不得塞进 SideBar。

### 可访问性与交互

- 分类列应暴露为一组同级可选项，每项提供可读名称、选中状态和禁用状态；不得把整列压成一个无法逐项操作的可访问元素。
- 选中态在视觉上同时使用底色、字重与品牌色区分，不只依赖颜色；禁用态必须同时向辅助技术暴露不可用状态。
- 指示条、反向圆角缺口和徽标圆点属于装饰元素，必须从无障碍树中隐藏，避免与分类名称重复朗读。
- `56` 已达平台最小触控尺寸，无需额外 `hitSlop`；但行高随内容变化时仍须保证整行可点。
- 切换分类后右侧内容的更新应可被辅助技术感知，该行为由调用方负责；SideBar 不得代为公告业务内容。
- 动态字体与长分类名不得通过缩小字号处理。`badge=true` 的文案在 Figma 为 `whitespace-nowrap`，但 `103` 列宽放不下长文案，实现收敛为单行省略；完整值应可通过可访问名称获取。

### React Native / Expo 实现约束

- 使用单一 SideBar 组件按稳定 `items` 数组渲染，整行为一个 `Pressable`；不要为两种 theme、有无图标或具体业务分类复制 JSX。
- 尺寸、间距、指示条、缺口与徽标偏移从 `componentTokens.sideBar` 读取，颜色与排版只引用语义 token。
- 指示条用绝对定位 + `marginTop` 负偏移实现垂直居中，不依赖百分比变换；反向圆角缺口用 `react-native-svg` 的 `Path` 按 Figma 路径绘制，不引入新依赖。
- 缺口位于行边界之外（上下各 `-9`），必须作为选中行的绝对定位子元素渲染，使其跟随行高变化；容器自身 `overflow: 'hidden'`，首项选中时上方缺口被裁掉，与 Figma 的 `overflow-clip` 一致。
- 图标槽通过接收当前状态前景色的 render prop 提供，使图标颜色跟随 Figma 定义的三态，调用方不需要自己判断选中态。
- Figma 的 `overflow-clip` 是静态画布行为。分类数量超出可视高度时实现改为纵向滚动，避免分类被静默裁掉；不滚动时与设计稿一致。滚动条、滚动指示与吸附行为 Figma 未定义。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24787:18812` 获取 SideBar 最新结构、变量与截图；必要时继续读取 `27264:20884`、`24787:18927` 与 `27264:20748`。
2. 确认 `theme`、是否带图标、每项的稳定 id 与 value、徽标与禁用项，并排除 `select=true + disable=true` 等无效组合。
3. 将容器底色、行内边距、三态排版与颜色、指示条、反向圆角缺口和徽标偏移映射到项目已有 token；缺失定义时先回到 Figma 核实。
4. 由调用方受控选中值并渲染右侧内容区，为每项提供明确的可访问名称。
5. 对照 Figma 验证 `103` 宽、`56` 行高、`16` / `8+8` 内边距、`3×14` 指示条、`9` 反向圆角、`8` 徽标圆点、三态排版，以及长文案、动态字体与无障碍状态。

### 项目实现现状

- 统一实现为 `src/components/SideBar.tsx`，尺寸与间距来自 `componentTokens.sideBar`。
- `theme=line` / `theme=tag`、`icon`、`badge`、`disable` 四个轴均已实现；`select=true + disable=true` 由实现逻辑收敛为「禁用优先、不表达选中」，与 Figma 不提供该组合一致。
- 已知设计缺口，扩展前必须先回到 Figma 核实：行的按压 / hover 态、分组标题与二级分类、徽标数量形态，以及超长分类列的滚动指示。
