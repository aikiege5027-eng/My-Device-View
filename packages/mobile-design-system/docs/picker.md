## Picker

### 当前结构摘要

- Picker 权威入口为节点 `24386:5250`，主组件集为 `27222:18084`，内部 `item/option` 组件集为 `27213:22629`。
- 主组件通过 `columns` 和 `title` 两个变体轴组合：支持 `1 column`、`2 columns`、`3 columns`、`4 columns`，每种列数均提供 `title=true/false`，共 8 个变体；标题文案通过 `titleText` 配置。
- 当前移动端基准宽度为 `375`，大多数变体高度为 `258`。`4 columns + title=false` 在当前 Figma 节点中为 `375×256`，header 高 `56`；其余已读取变体为 header 高 `58`、总高 `258`。这是当前节点的显式差异，不得在未确认设计更新前自行归一。
- Picker 由顶部圆角容器、header、滚轮内容区和底部 `16` 内边距组成。容器使用 `Color/grey/bg-color-container`；当前顶部圆角基准为 `12`，实现时应映射到集中式 radius/component token。
- Header 始终保留左侧 Cancel 和右侧 Confirm；`title=false` 只隐藏居中标题，不隐藏 header 或两侧操作。标题使用 `18/26 Semibold` 完整 typography token；Cancel / Confirm 使用 `Body 14/22 Regular`，分别映射 `text/text-color-secondary` 与 `Color/brand/brand-color`。
- 内容区基准高 `184`，左右各留 `16`；1–4 列在 `343` 可用宽度内无列间距等宽分配。每列显示 5 个 `24` 高 option，相邻 option 间距为 `16`，因此滚动吸附步距为 `40`。
- 中央第三项是当前选中项。跨列共用的 `picker-indicator` 基准位于 `x=16, y=130`，宽 `343`、高 `40`，使用 `Color/grey/bg-color-component` 和 `radius/radius-medium`；indicator 位于 option 文字下层，不应遮挡滚动或点击。当前 `4 columns + title=false` 的 header / content 比其他变体整体上移 `2`，但 indicator 仍固定在面板 `y=130`，因此该 Figma 变体的第三项文字中心与 indicator 中心存在 `2` 的显式偏差；实现须保持节点现状，不得自行归一。
- 内容区顶部和底部各有 `48` 高渐隐 mask，用容器背景色向透明过渡；mask 只负责视觉收束，不代表禁用区域或额外状态。
- `item/option` 定义 normal、selected 和 empty 三种有效形态。普通项使用 `H7 16/24 Regular` 与 `text/text-color-secondary`，选中项使用 `H7 16/24 Semibold` 与 `text/text-color-primary`；文字单行居中并在列宽不足时省略。empty 只用于保留多列数据的视觉对齐，不显示文字，且当前没有 `selected=true + empty=true` 组合。

### 组件规则

- IMPORTANT：项目中的滚轮选择必须复用统一 Picker 组件及 Figma 已定义的列数、标题和 option 状态，不得为日期、地区或业务枚举分别复制滚轮、选中背景、渐隐 mask 或 header。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5250` 读取最新结构、变量与截图；本摘要不能替代 Figma 中的尺寸、排版、颜色、圆角和组件属性。
- Picker API 应围绕稳定的 `columns` 数据、每列 options、受控选中值、`title` / `titleText`、选择变化、Cancel 和 Confirm 回调建模。列数必须由稳定数据明确产生并限制为 1–4，不能开放 0 列、5 列或横向滚动等 Figma 未定义结构。
- 每个 column 和 option 必须提供稳定 `id` 与稳定值；不得使用数组索引作为长期标识，也不得以显示文案兼作唯一值。业务级联关系由受控数据负责，Picker 不得根据示例中的省/市/区文案自行推断级联规则。
- 滚动中的临时选择与 Confirm 后的提交必须有清晰、可控的数据流；Cancel 和 Confirm 应分别触发明确回调，组件不得在调用方不知情的情况下提交、回滚或持久化业务值。
- `title=false` 只移除居中标题且不保留标题占位；左右 Link 操作仍按 Figma 对齐。标题启用时必须提供非空、可读的 `titleText`。
- Cancel / Confirm 必须复用统一 Link 组件的 `medium + default/primary + normal + no icon + no underline` 定义。若项目尚无 Link 实现，应先读取该嵌套组件的权威节点并补齐统一组件，不得用裸 Text、字符或页面内临时样式仿制。
- 1–4 列必须在内容可用宽度内等宽分配，列间不添加 Figma 未定义的 gap、分割线或边框；不得通过缩小字体或整体缩放容纳更多列。
- 每列应保持 `24` option 高、`16` 项间距和 `40` 吸附步距。除 Figma 当前明确保留的 `4 columns + title=false` 特殊偏差外，选中 option 中心应与统一 indicator 中心对齐；该特殊变体必须按面板绝对 `y=130` 渲染 indicator，不得因 header 高度变化将其上移。indicator 和上下 mask 由 Picker 统一渲染，不得为每列重复绘制。
- empty option 仅作为不可选、不可朗读的布局占位；类型或运行时校验必须阻止 empty 同时成为 selected。依赖列暂无数据时是否清空、保留或显示占位由业务规则明确传入，不得由组件猜测。
- 普通和选中 option 必须成套使用对应 Typography 与 Color token；不得通过 opacity、临时加粗、缩放或手写颜色推导状态。长 option 使用 Figma 当前定义的单行省略，不得换行破坏滚轮节距。
- `375` 是展示基准，不是固定屏幕宽度；实现应填满父容器可用宽度并保留左右 `16` 内容边距。当前 `4 columns + title=false` 的 `256/56` 尺寸差异必须在实现前与最新 Figma 对照，不得静默改成其他变体的 `258/58`。
- 当前节点只定义 Picker 面板本体，没有定义遮罩、弹出/收起动画、点击遮罩关闭、系统返回键、拖拽手势、安全区、disabled、loading、error 或异步 Confirm 状态；业务需要这些能力时应先确认对应设计或补充设计系统定义，不得自行臆造。

### 可访问性与交互

- 每一列应暴露为独立、带名称的可调节选择控件，向辅助技术朗读当前值，并支持平台等价的增大/减小或前一项/后一项操作；多列不得合并成一个无法逐列操作的焦点。
- 当前选中项必须通过可访问状态或值明确表达；视觉上同时使用 indicator、字重和文本色区分，不能只依赖颜色。empty option 必须从无障碍树中隐藏。
- Cancel 和 Confirm 必须暴露为按钮并提供明确动作名称；标题存在时应作为 Picker 的可访问名称或标题。`title=false` 时调用方必须提供等价的 accessibility label，不得让控件成为无名称区域。
- indicator、渐隐 mask 和非选中项的重复装饰信息应避免造成重复朗读；滚动停止并完成吸附后再公告稳定选中值，避免滚动过程中连续播报无效中间状态。
- 当 Picker 被宿主以 modal 或 bottom sheet 形式呈现时，宿主必须管理初始焦点、背景不可操作、关闭后的焦点恢复和系统返回路径；这些模态行为不能仅靠 Picker 面板中的视觉层模拟。
- 动态字体、长文案和本地化不得通过缩小字号处理。option 沿用单行省略；标题或操作文案可能与两侧操作重叠时，若目标设计未提供长文案方案，应先向用户确认。

### React Native / Expo 实现约束

- 使用单一受控 Picker 组件，根据稳定 columns 数组渲染 1–4 个滚轮；不要为不同列数、有无标题或具体业务场景维护重复 JSX。
- 每列可使用适合平台且可访问的原生滚轮能力，或使用 `ScrollView` / `FlatList` 实现等价滚动；自定义实现必须以 `40` 为吸附步距，在滚动停止后解析稳定选中值。常规 7 个变体保证中央 option 与 indicator 精确对齐；`4 columns + title=false` 按 Figma 当前绝对 `y=130` 保留 `2` 偏差。
- 多列容器使用 flex 等宽布局并裁切各列溢出；option 保持单行居中和省略。不得按 `375` 写死列宽，也不得以整屏绝对坐标定位 option。
- indicator 应在 columns 后方统一铺设，顶部/底部 mask 在前方统一覆盖，并设置为不拦截触摸和无障碍事件。渐变颜色必须来自容器语义 token，不得用固定白色、option opacity 或隐藏列表项模拟。
- 选择值由调用方受控；组件可维护仅服务于滚动手势的瞬时位置，但外部 value 更新时必须可靠同步到对应列，且不得产生回调循环。级联数据更新后应按稳定值重新定位，不得依赖旧数组索引。
- Picker 面板与 modal / bottom sheet presenter 分层实现；宿主负责遮罩、动画、安全区和系统关闭行为。不得把未在当前 Figma 节点定义的平台区域或 Home Indicator 直接画进 Picker。
- 需分别验证 iOS、Android 和 Web 预览中的吸附、惯性滚动、触控、键盘/辅助技术操作及动态字体；平台原生外观与 Figma 不一致时，应通过项目统一封装保持设计语义，而不是在业务页面各自覆盖样式。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5250` 获取 Picker 最新结构、变量与截图；必要时继续读取主组件集 `27222:18084` 和 `item/option` 组件集 `27213:22629`。
2. 确认列数、每列稳定数据与选中值、是否显示标题、标题文案，以及 Cancel / Confirm 的业务语义；明确是否存在级联关系。
3. 将容器、indicator、mask、标题、操作文案和 option 状态映射到项目已有语义 token 与统一 Link 组件；缺失定义时先回到 Figma 核实。
4. 实现受控滚动与 `40` 步距吸附，阻止无效 empty/selected 组合，并由独立宿主处理经设计确认的 modal、bottom sheet 和安全区能力。
5. 对照 Figma 验证 1–4 列、有/无标题、普通/选中/empty option、中央对齐、渐隐 mask、当前特殊尺寸差异，以及触控、动态字体和无障碍操作。

### 项目实现现状

- 统一实现为 `src/components/Picker.tsx`，尺寸与间距来自 `componentTokens.picker`，Cancel / Confirm 复用 `src/components/Link.tsx`。业务不得再自行绘制滚轮、indicator、渐隐 mask 或 header。
- 滚轮面板本体抽到 `src/components/internal/WheelPanel.tsx`，由 `Picker`、`DateTimePicker` 与 `Calendar` 的内嵌时间滚轮共用。`Picker` 只负责 1–4 列的类型约束与 `4 columns + title=false` 的 `headerHeight=56` 特例，面板几何不在 `Picker` 内重复定义。
- 列数由 `PickerColumns` 元组联合在类型层限制为 1–4；`empty` 选项在类型上不带 `value`，因此无法成为选中项。标题通过判别联合约束：`title=true` 必须提供非空 `titleText`，`title` 缺省时必须提供 `accessibilityLabel`。
- 选中值为受控 `PickerValue`，按稳定 column id 索引而非数组下标；`onChange` 在吸附完成后触发，`onConfirm` 提交当前受控值，组件自身不持久化业务值。
- 滚轮用 `ScrollView` + `snapToInterval={40}` 实现，上下留白 `(184 - 40) / 2 = 72`，使首末项可进入中央选择位置。indicator 使用面板绝对 `y=130` token：常规 7 个变体与中央 option 对齐，`4 columns + title=false` 保留 Figma 当前 `2` 偏差。渐隐 mask 用 `react-native-svg` 渐变绘制，未引入新依赖。
- 吸附落到 `empty` 位置时回落到最近的可选项；这是"empty 不可选"的必要推论，不是新增视觉状态。
- 选中值在触摸结束（`onScrollEndDrag` / `onMomentumScrollEnd`）时提交。Web 的鼠标滚轮与 trackpad 不产生这两个事件，因此 `WheelPanel` 另有一层「滚动静止后兜底 settle」：仅在非触摸滚动时生效，触摸期间不参与，避免与手势抢 `scrollTo`。这是实现层为跨平台一致性补的逻辑，不改变任何 Figma 定义的视觉尺寸。
- 已知设计缺口，扩展前必须先回到 Figma 核实：Link 的 press/hover/disabled/underline/图标槽与其余尺寸尚未读取，故组件未开放；Picker 的遮罩、弹出动画、点击遮罩关闭、系统返回、安全区、disabled / loading / error 与异步 Confirm 同样未定义，须由宿主层按已确认设计实现。
- Link 的触控热区用 `hitSlop` 扩展到约 `44`，不改变 `22` 的视觉高度与相邻间距；这是可访问性要求，不改动 Figma 视觉尺寸。
