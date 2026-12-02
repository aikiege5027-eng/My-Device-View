## ActionSheet

### 当前结构摘要

- 权威入口为节点 `24386:5277`（图层名 `ActionSheet 动作面板`），主组件集为 `27454:30291`，`item/action-cell` 组件集为 `27454:29041`，`item/action-des` 组件集为 `27454:29431`。
- 主组件有 5 个 variant 轴：`theme=list|gird`、`align=center|left`、`cancel=true|false`、`description=true|false`、`item`（列表 2/4/6，宫格 2/4/6/8 与 `>8(only gird)`），共 64 个变体。Figma 图层名把「宫格」拼作 `gird`，代码统一使用 `grid` 并在此登记映射。
- 面板顶部圆角为 `12`，`375` 是展示宽度而非固定组件宽度。
- `theme=list` + `cancel=true`：容器底色为 `Color/grey/bg-color-component`，cell 组与 cancel-cell 之间有 `8` 的 auto layout 间距，该间距透出容器底色，是列表型唯一的分组方式。`cancel=false` 时没有该间距，容器底色也不参与视觉。
- `item/action-cell` 基准高度为 `56`（`24` 行高 + 上下各 `16` 内边距），底色 `Color/grey/bg-color-container`，底部 `0.5` 分割线使用 `Color/grey/component-stroke`；组内最后一项为 `no-border=true`，不画分割线。
- cell 的 `theme` 决定文案色：`default` → `text/text-color-primary`、`primary` → `Color/brand/brand-color`、`error` → `Color/error/error-color`；`disabled=true` 统一解析为 `text/text-color-disabled`。Figma 当前只为 `theme=default` 定义了 `disabled=true`。
- cell 的 `icon=true` 在文案前增加 `24×24` 图标槽，内容间距为 `8`。`align=center` 时内容整体居中、文案占满剩余宽度并单行省略；`align=left` 时内容靠左。
- cell 的 `badge=true` 是文案右上角的 `8×8` error 圆点（无文案），通过 `size-0` 锚点以 `left:-2 / top:-16` 定位。该状态下文案不再占满行宽，整体内容按 `align` 排列，徽标紧随文案。
- `item/action-des` 基准高度为 `46`（`22` 行高 + 上下各 `12` 内边距），文案使用 `Body 14/22 Regular` 与 `text/text-color-placeholder`。列表型说明行为 `no-border=false`（带分割线），宫格型为 `no-border=true`（不带分割线）。
- cancel-cell 基准高度为 `48`（`24` 行高 + 上下 `12`、左右 `16` 内边距），文案使用 `H7 16/24 Regular` 与 `text/text-color-primary`。
- `theme=gird` 的容器底色即 cell 底色（`bg-color-container`），分组靠 `gird` 容器底部的 `0.5` 分割线。`gird` 容器上下内边距为 `8`；`description=true` 时取消上内边距，由说明行自身的 `12` 承担。
- 宫格有两档 item：`item/4 columns` 为 `40` media 槽 + `Foot 12/20 Regular` 标题、基准行高 `96`；`item/≤3 columns` 为 `48` media 槽 + `Body 14/22 Regular` 标题、基准行高 `106`。两档的 item 内边距均为上 `16`、下 `12`、左右 `8`，media 与标题间距 `8`。
- Figma 按 item 数选择列数与档位：`2`→2 列（`≤3 columns`）、`4`→4 列（`4 columns`）、`6`→2 行 × 3 列（`≤3 columns`）、`8`→2 行 × 4 列（`4 columns`）、`>8`→4 列。`align=left` 的宫格 item 改为固定 `80` 宽并在行内左侧紧排，始终使用 `4 columns` 档。
- media 槽圆角为 `radius/radius-medium`。image 形态为 `cover` 图片 + `0.5` 描边，描边使用裸值 `rgba(20, 20, 20, 0.06)`（Figma 未绑定颜色变量）；icon 形态为 `Color/grey/bg-color-component` 底色 + `8` 内边距 + `24×24` 图标。
- 宫格的徽标是带文案的 `Badge 徽标`（示例 `NEW`）而不是列表的圆点：高 `16`、左右内边距 `4`、最小内容宽 `8`、全圆角、error 底色、`Foot 10/Semibold` 白色文案，中心位于 media 槽右上角偏移 `(-2, -1)`。
- Figma 另给出三种宫格用法：`Multiple Rows Scrolling 多行滚动宫格`、`with Swiper 带翻页宫格`（`27478:26787`）、`with Description And Scrolling 带描述多行滚动宫格`。`swiper` 行为 `p=12`、`gap=8`、`8×8` 圆点，当前页圆点为 `Color/brand/brand-color`，其余为 `Color/grey/component-stroke`。
- Figma 中部分 `align=center` 宫格变体的高度比同结构变体多 `10` / `20`，来源是该变体使用了 `item/≤3 columns` 档（行高 `106` 而非 `96`），不是额外的结构或状态。
- 当前节点未定义：遮罩、弹出/收起动画、点击遮罩关闭、系统返回、安全区、cell 的按压态与 hover 态、`theme=primary|error` 的禁用态、宫格 item 的禁用态、翻页的页大小与吸附规则。

### 组件规则

- IMPORTANT：项目中的底部动作面板必须复用统一 ActionSheet，不得在页面里各自用 `Pressable` + `Text` 拼出「操作列表 + 取消」结构。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5277` 读取最新定义；本摘要不能替代 Figma 中的间距、排版、颜色与 variant 组合。
- 组件 API 必须围绕 `theme`、`align`、`cancel`、`description` 四个轴与 item 数据建模，并以判别联合阻止 Figma 未定义的组合：`cancel=true` 必须同时提供取消回调；列表 item 与宫格 item 的数据形状不得互换。
- item 必须提供稳定 `id`，不得使用数组索引或显示文案兼作标识。
- 列表 cell 的 `theme` 表达语义而非配色偏好：破坏性操作用 `error`，主操作用 `primary`，其余用 `default`。`disabled` 必须阻止回调，并使用 `text/text-color-disabled` 而不是整体 opacity。
- 列表徽标是圆点、宫格徽标是带文案的 Badge，两者不得互换实现，也不得用字符或业务 SVG 仿制。Figma 的 `Badge 徽标` 目前没有独立权威节点登记在本文件，组件内实现只覆盖 ActionSheet 用到的形态；需要在其他场景使用徽标时应先读取其权威节点并抽成统一组件。
- 宫格列数必须落在 Figma 定义的 2–4 列内。缺省时按 item 数推导（2→2、4→4、6→3、8→4、`>8`→4），数量不在该集合内时必须显式传入列数，实现层在 `__DEV__` 下告警。
- media 槽只使用 image 或 icon 两种形态，尺寸随列数档位切换，不得在 4 列布局里使用 `48` 的 media 或在 2–3 列布局里使用 `40` 的 media。
- 翻页宫格与多行滚动宫格只改变容器的滚动方式，不改变 item 几何、列数或徽标位置；swiper 圆点只反映当前页，不承载额外状态。
- 分组方式不得自行替换：列表型用 `8` 间距 + 容器底色，宫格型用 `0.5` 分割线。不得为「更干净」给宫格也加间距，或给列表也加分割线。
- 未在 Figma 定义的遮罩、动效、按压态、宫格禁用态不得自行补值；需要时先读取对应设计或补充设计系统定义。

### 可访问性与交互

- 每个 cell 与宫格 item 必须暴露为按钮并具有可读名称，默认取文案；`disabled` 必须同时向辅助技术暴露不可用状态并阻止回调。
- 图标槽与 media 槽属于装饰元素，必须从无障碍树中隐藏，避免与按钮名称重复朗读。
- 列表的圆点徽标没有文案，若承载「有新内容」等含义，必须由调用方提供可读说明并合并到按钮名称中；宫格徽标的文案必须进入按钮的可读名称。
- 取消入口必须是独立按钮并有明确动作名称；`cancel=false` 时宿主必须提供等价的关闭路径（遮罩点击、系统返回等），不得让面板没有退出方式。
- `56` 与 `96` / `106` 均已满足平台最小触控尺寸，但整行 / 整格必须都可点击，不得只把文案或图标作为热区。
- swiper 圆点是装饰元素，必须从无障碍树隐藏；翻页状态应通过滚动容器本身的语义表达。

### React Native / Expo 实现约束

- cell 与宫格 item 均使用单一 `Pressable` 渲染，不要为 64 个变体复制 JSX，也不得用绝对坐标还原 `375` 示例。
- 尺寸、内边距、media 尺寸、徽标几何与分割线宽度从 `componentTokens.actionSheet` 读取；颜色与排版只引用语义 token，media 描边使用 `colorThemes.light.actionSheet.gridMediaBorder`。
- 徽标使用 `0×0` + `alignItems/justifyContent: 'center'` 的锚点容器定位，对应 Figma 的 `size-0` 包裹层；不要使用百分比 `translate`，各端解析不一致。
- `align=center` 的宫格 item 使用 `flex: 1` + `minWidth: 0` 等宽分配，`align=left` 使用固定 `80` 宽 + `flexShrink: 0`；不得按 `93.75` 写死列宽。
- Figma 的 `0.5` 分割线在该节点中是内描边（不占布局高度），而 React Native 的 `borderBottomWidth` 会叠加 `0.5` 到布局高度。基准 `280` / `256` 等整体高度用于视觉验收，不应写死面板或 cell 高度。
- 翻页使用横向 `ScrollView` + `pagingEnabled`，页宽由 `onLayout` 实测得到；多行滚动使用纵向 `ScrollView` 并按「可视行数 × 行高」限制高度。两者不得同时启用。
- 面板与 modal / bottom sheet presenter 分层实现，遮罩、动画、安全区与系统关闭行为由 `src/components/BottomSheet.tsx` 宿主负责。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5277` 获取最新结构、变量与截图；必要时继续读取 `27454:30291`、`27454:29041`、`27454:29431`。
2. 确认 `theme`、`align`、`cancel`、`description` 取值与 item 数量，并核对该组合在 Figma 中确实存在。
3. 确认每个 item 的稳定 id、文案、语义 theme、禁用状态、图标 / media 来源与徽标文案。
4. 将排版、颜色、圆角、media 几何与徽标映射到 `componentTokens.actionSheet` 与语义 token；缺失定义时先回到 Figma 核实。
5. 对照 Figma 验证 `56` cell 高度、`46` 说明行、`48` 取消行、`8` 分组间距、宫格 `96` / `106` 行高、`40` / `48` media、徽标位置、`align=left` 的 `80` 固定宽、swiper 圆点配色，以及触控热区与无障碍状态。

### 项目实现现状

- 统一实现为 `src/components/ActionSheet.tsx`，尺寸与间距来自 `componentTokens.actionSheet`。`theme=list` 与 `theme=grid` 通过判别联合区分，各自的 item 数据形状不可互换。
- `cancel` 为判别联合：`cancel=true` 必须提供 `onCancel`，`cancel` 缺省时不接收 `cancelText` / `onCancel`，不会留下取消行占位。
- 宫格列数由 `resolveGridColumns` 按 Figma 的 item 数映射推导，`align=left` 固定 4 列并使用 `80` 宽固定档；数量不在 `2/4/6/8/>8` 内时在 `__DEV__` 下 `console.warn` 并回落到 4 列。
- 列表徽标（`badge?: boolean`）与宫格徽标（`badge?: string`）按 Figma 的两种形态分别建模，不共用一套实现。
- 翻页通过 `rowsPerPage` 启用（横向 `pagingEnabled` + swiper 圆点），多行滚动通过 `maxVisibleRows` 启用（纵向滚动）。页大小与可视行数在 Figma 中没有数值定义，由调用方按场景传入。
- 已知设计缺口，扩展前必须先回到 Figma 核实：cell 的按压 / hover 态、`theme=primary|error` 的禁用态、宫格 item 的禁用态、`Badge 徽标` 的独立组件定义，以及面板的遮罩与动效。
