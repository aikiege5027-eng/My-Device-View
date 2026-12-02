## DateTimePicker

### 当前结构摘要

- 权威入口为节点 `24386:5248`（图层名 `DateTimePicker 时间选择器`），主组件集为 `27227:19113`，`item/datetime-option` 组件集为 `27227:18734`。
- 主组件有 2 个 variant 轴：`mode` 与 `title=true|false`，共 20 个变体。全部变体均为 `375×258`、header `58`，不存在 Picker 中 `4 columns + title=false` 的 `56` 特例。
- 面板几何与 Picker 完全一致：顶部圆角 `12`、底部内边距 `16`、header 上下内边距 `16`、内容区高 `184`、左右各留 `16`、option 高 `24` + 间距 `16`（吸附步距 `40`）、每列显示 5 个 option、indicator 固定在面板绝对 `y=130` 且为 `343×40` + `radius/radius-medium` + `Color/grey/bg-color-component`、上下各 `48` 渐隐 mask。
- Header 始终保留左侧 Cancel（`Body 14/22 Regular` + `text/text-color-secondary`）和右侧 Confirm（`Body 14/22 Regular` + `Color/brand/brand-color`）；`title=false` 只隐藏居中标题（`H6 18/26 Semibold` + `text/text-color-primary`），不隐藏 header 或两侧操作。
- `item/datetime-option` 的三种形态与 Picker 的 option 一致：普通项 `H7 16/24 Regular` + `text/text-color-secondary`，选中项 `H7 16/24 Semibold` + `text/text-color-primary`，`empty=true` 为不显示文字的对齐占位。
- `mode` 决定列构成，已逐一读取确认：`year`→年（1 列）、`month`→年 + 月（2 列）、`date`→年 + 月 + 日（3 列）、`date week`→年 + 月 + 日（3 列，日列文案含星期，示例 `10th Mon.`）、`date with hour`→4 列、`date with minute`→5 列、`date with second`→6 列、`hour`→1 列、`minute`→时 + 分（2 列）、`second`→时 + 分 + 秒（3 列）。6 列是当前节点的最大列数。
- Figma 示例文案为英文本地化示例（`2021`、`January`、`8th`、`10th Mon.`），不是组件定义的格式。节点未定义任何日期格式化规则、语言包或月末 / 闰年处理。
- 当前节点未定义：遮罩、弹出/收起动画、点击遮罩关闭、系统返回、安全区、disabled / loading / error 状态、异步 Confirm，以及可选时间范围的视觉表达。

### 组件规则

- IMPORTANT：项目中的日期 / 时间滚轮必须复用统一 DateTimePicker，不得为日报、周报、事件时间范围等场景分别复制滚轮、选中背景、渐隐 mask 或 header。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5248` 读取最新定义；本摘要不能替代 Figma 中的尺寸、排版、颜色与 `mode` 列构成。
- DateTimePicker 与 Picker 的面板几何完全相同，必须共用同一套滚轮实现与 token，不得为时间场景另写一份滚轮。
- 列构成只能由 `mode` 推导，不得让调用方任意拼列；不得开放 Figma 未定义的 `mode`，也不得把 `date week` 的星期拆成独立列。
- 受控值必须是单一时间点而非多个独立数字，避免出现「2 月 31 日」这类不存在的组合。改动年 / 月时必须按当月实际天数收敛日，不得依赖 `Date.setMonth` 的月末溢出行为。
- 可选范围必须由调用方显式给出：含年列的 `mode` 必须提供上下界，仅含时间列的 `mode` 在 Figma 中没有日期边界定义，不得自行推导默认范围或年份跨度。
- 列文案的本地化必须由调用方提供。组件默认只输出裸数值，不得内置语言包、月份名、序数词或星期缩写，也不得按运行环境猜测格式。
- Cancel / Confirm 必须复用统一 Link 组件的 `medium + default/primary + normal + no icon + no underline` 定义；滚动中的临时选择与 Confirm 后的提交必须分别回调，组件不得自行持久化业务值。
- `title=false` 时不保留标题占位，调用方必须提供等价的 accessibility label。
- 未在 Figma 定义的遮罩、动效、disabled / loading / error 与异步 Confirm 不得自行补值。

### 可访问性与交互

- 每一列暴露为独立的可调节控件，向辅助技术朗读当前值，并支持平台等价的前一项 / 后一项操作；多列不得合并成一个无法逐列操作的焦点。
- 每列必须有明确的可读名称（年、月、日、时、分、秒），不得让列成为无名称区域。
- 当前选中项必须通过可访问状态或值明确表达；indicator、渐隐 mask 与 `empty` 占位必须从无障碍树隐藏。
- 滚动停止并完成吸附后再公告稳定选中值，避免滚动过程中连续播报无效中间状态。
- 面板以 modal / bottom sheet 呈现时，宿主负责初始焦点、背景不可操作、关闭后的焦点恢复与系统返回路径。

### React Native / Expo 实现约束

- 使用与 Picker 相同的内部滚轮面板，按 `mode` 生成 1–6 列；不要为 10 个 `mode` 或有无标题复制 JSX。
- 每列使用 `ScrollView` + `snapToInterval={40}`，上下留白为 `(184 - 40) / 2 = 72`，使首末项也能进入中央选择位置。
- 多列容器使用 flex 等宽布局并裁切各列溢出；6 列时列宽约为 `57.17`，不得按 `375` 写死列宽。
- 受控值使用 `Date`，按稳定的单位 id（而非数组下标）索引滚轮位置；外部值更新时必须可靠同步到各列，且不得产生回调循环。
- 遮罩、动画、安全区与系统关闭行为由 `src/components/BottomSheet.tsx` 宿主负责。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5248` 获取最新结构、变量与截图；必要时继续读取 `27227:19113` 与 `27227:18734`。
2. 确认 `mode`、是否显示标题、标题文案，以及 Cancel / Confirm 的业务语义。
3. 确认可选范围的上下界与各列的本地化格式，并与对应设计稿核对文案样式。
4. 将容器、indicator、mask、标题、操作文案与 option 状态映射到 `componentTokens.picker` / `componentTokens.dateTimePicker` 与统一 Link 组件。
5. 对照 Figma 验证 10 个 `mode` 的列数、有/无标题、普通 / 选中 option 排版、`58` header、`130` indicator、`40` 吸附步距、渐隐 mask，以及触控、动态字体与无障碍操作。

### 项目实现现状

- 统一实现为 `src/components/DateTimePicker.tsx`。滚轮面板抽到 `src/components/internal/WheelPanel.tsx`，由 `Picker`、`DateTimePicker` 与 `Calendar` 的内嵌时间滚轮共用；`Picker` 的 `4 columns + title=false` 仍通过 `headerHeight=56` 保留 Figma 现状的 `2` 偏差。
- `mode` 到列构成的映射登记在 `modeUnits`，与上方摘要逐项对应；列数由 `mode` 决定，调用方无法任意拼列。
- 受控值为 `Date`。含年列的 `mode` 在类型上强制要求 `minDate` / `maxDate`；仅含时间列的 `mode` 在类型上不接收这两个属性。
- 每列候选值由 `unitRange` 按上层单位的当前取值收窄：只有落在边界年 / 月 / 日 / 时 / 分上时才收敛到边界分量。改动高位单位后统一用 `clampDate` 再夹一次区间，日按当月实际天数收敛。
- 列文案通过 `formatters` 注入，默认只输出裸数值（月份按 1–12 呈现，内部仍为 0–11）。`date week` 的星期后缀必须由调用方在 `formatters.day` 中基于回调传入的候选 `Date` 生成。
- 列的可读名称默认为英文（`Year`…`Second`），可通过 `columnLabels` 覆盖。
- 已知设计缺口，扩展前必须先回到 Figma 核实：遮罩、弹出动画、点击遮罩关闭、系统返回、安全区、disabled / loading / error、异步 Confirm，以及超出可选范围的 option 视觉表达。
