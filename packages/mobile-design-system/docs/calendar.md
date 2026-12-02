## Calendar

### 当前结构摘要

- 权威入口为节点 `24386:5262`（图层名 `Calendar 日历`），主组件集为 `27213:17690`，`item/date` 组件集为 `27205:14790`。
- 主组件有 3 个 variant 轴：`type=single|multiple|range`、`format=default|suffix|prefix&suffix`、`timePicker=false|true`，共 18 个变体。`item/date` 有 9 个 variant 轴，当前发布 38 个状态组合。
- 面板为 `375×668`，顶部圆角 `12`，底色 `Color/grey/bg-color-container`。`668` 是容器上的显式高度；`375` 仍是展示宽度。
- title 行与 Cascader 一致：基准高度 `58`、内边距 `16`、标题 `H6 18/26 Semibold` + `text/text-color-primary` 居中、`close-M` 为 `24×24` 且在 `375` 基准下位于 `left:335 / top:17`。
- `days` 星期表头基准高度 `46`（`22` 行高 + 上下各 `12` 内边距），左右内边距 `16`、列间距 `4`，7 个 item 等宽；文案使用 `Body 14/22 Regular` + `text/text-color-secondary` 居中。Figma 当前从 `SUN` 起。
- 内容区按月连续排列并纵向滚动：星期表头与首个月份、以及相邻月份之间的间距为 `16`。每个 `month` 块左右内边距 `16`，月份标题（示例 `March 2023`）为 `Body 14/22 Regular` + `text/text-color-primary`，标题与 `table` 之间间距 `8`。
- `table` 在 `375` 基准下宽 `343`，行高 `60`、行间距 `8`、列间距 `4`，因此单格宽约 `45.57`（`(343 - 6 × 4) / 7`）。`item/date` 主组件标称 `44×60`，实例会被拉伸到列宽。
- `item/date` 为上下内边距 `4`、圆角 `radius/radius-medium` 的纵向容器：日期数字使用 `H7 16/24 Semibold`，prefix / suffix 使用 `10/16 Regular`。Figma 用 `margin-bottom: -2` 让多行内容在 `60` 的格子里收紧，只在后面还有一行内容时出现。
- `item/date` 的垂直对齐由实际行数决定：只有日期 → 居中（`27205:14789`）；日期 + suffix → 底部对齐（`27205:14788`）；prefix + 日期 + suffix → 居中（`27205:14787`）；prefix + 日期 → 顶部对齐（`27205:14927`）。
- `item/date` 的状态取值：默认文案 `text/text-color-primary`；`prefix=true` 时 prefix 与日期数字整体使用 `Color/error/error-color`（suffix 仍为 `text/text-color-disabled`）；`now=true` 日期数字使用 `Color/brand/brand-color`；`disabled=true` 文案使用 `text/text-color-disabled`；`empty=true` 为无底色、无文案的占位。
- 选中与区间：`select=true` 为 `Color/brand/brand-color` 底色 + 四角 `6` 圆角 + 白色文案；`select-start=true` 只保留左侧圆角并在右侧 `-4` 处补一条 `4` 宽 `brand-color-light`；`select-end=true` 镜像处理；`hight-light=true` 为 `brand-color-light` 底色、无圆角，并额外有一层 `inset: 0 -4px` 的同色背景。`4` 的延伸量等于列间距，作用是让区间底色跨列连续。
- footer 基准高度 `80`（Button `48` + 上下各 `16` 内边距），底色 `bg-color-container`，内含一个占满可用宽度的 Button（`size=large`、`variant=base`、`theme=primary`、`shape=round`，内边距 `20/12`、`H7 16/Semibold`、白色文案）。
- `timePicker=true` 在 footer 之上插入 `375×178` 的 `timePicker` 块：header `58` 只有居中标题（示例 `Time`），没有 Cancel / Confirm；内容区高 `104`（3 个 option）、2 列（时、分）、左右各留 `16`、列间距 `16`；indicator 位于块内绝对 `y=90`，为 `343×40`；上下渐隐 mask 各 `32`；块底部内边距 `16`。该块复用与 Picker 相同的 option 与吸附几何。
- 当前节点未定义：遮罩、弹出/收起动画、点击遮罩关闭、系统返回、安全区、格子的按压态 / hover 态、`select` 与 `now` / `disabled` 的组合、月份切换入口、周起始日切换、确认按钮的禁用 / loading 态，以及 `timePicker` 的分钟步进。

### 组件规则

- IMPORTANT：项目中的日期选择必须复用统一 Calendar，不得为单选、多选、区间或带时间的场景分别绘制月份表格、区间底色或底部操作。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5262` 读取最新定义；本摘要不能替代 Figma 中的格子几何、状态配色与 variant 组合。
- 组件 API 必须围绕 `type`、`format`、`timePicker` 三个轴与受控选中值建模，并用判别联合把每种 `type` 绑定到对应的值形状（单个日期 / 日期数组 / 区间对象），不得用一个松散对象覆盖三种语义。
- 月份范围必须由调用方显式给出上下界，组件不得自行决定渲染多少个月或默认年份跨度。
- 格子状态的解析顺序必须明确且不叠加：`empty` → `disabled` → 选中（含区间端点）→ `hight-light` → `now` → 默认。Figma 没有定义 `select` 与 `now`、`select` 与 `disabled` 的组合，不得自行合成这些视觉。
- 区间底色必须通过向列间隙延伸 `4` 来保持连续：中间段向左右各延伸，两端只向区间内侧延伸。不得改用负 margin 吞掉列间距，也不得去掉列间距来「省掉」延伸层。
- 区间端点的圆角必须按 Figma 裁切（起点只留左侧、终点只留右侧）；只选了起点时没有区间可衔接，应按完整圆角的 `select` 渲染。
- `format` 决定格子的行结构与垂直对齐，具体文案由每一天的数据提供。某一天没有对应文案时保留空行以维持行内对齐，不得让同一行的格子高度不一致。
- `prefix` 表达节日 / 特殊标记语义，会把 prefix 与日期数字整体改为 error 语义色；不得把它当作普通副标题使用，也不得单独给 prefix 上色而让日期保持主文本色。
- 月份标题与星期表头的本地化必须由调用方提供。组件不得内置语言包、月份名或星期缩写，也不得按运行环境猜测格式。
- 底部操作必须复用统一 Button 组件的 `large + round + base/primary + block`，不得在组件内重画按钮或改用其他尺寸。
- `timePicker` 必须复用与 Picker / DateTimePicker 相同的滚轮实现与 option 几何，只替换内容高度、mask 高度、indicator 位置并隐藏两侧操作；不得另画一套滚轮，也不得在该块内重复提交入口。
- 未在 Figma 定义的遮罩、动效、按压态、月份切换入口、确认按钮状态与分钟步进不得自行补值。

### 可访问性与交互

- 面板必须有可读名称：有标题时取标题，无标题时由调用方提供等价的 accessibility label。
- 每个可选日期必须暴露为按钮并具有可读名称与选中状态；`disabled` 必须同时暴露不可用状态并阻止回调，`empty` 占位必须从无障碍树中隐藏。
- 状态不得只依赖颜色：选中、区间、今天与禁用必须同时通过可访问状态或可读名称表达。
- 星期表头是表格的列说明，应从无障碍树中隐藏或作为列标题提供，不得逐个朗读成可操作元素。
- 月份标题应作为对应月份的区块标题，使辅助技术能在长列表中定位当前月份。
- `timePicker` 的时、分两列必须分别暴露为可调节控件并有明确名称；indicator 与渐隐 mask 必须从无障碍树隐藏。
- 底部确认按钮必须保持可达，不得因月份列表过长而被挤出视口；按钮须遵守 Button 的 disabled / loading 与防重复提交规则。

### React Native / Expo 实现约束

- 月份、周、格子均由数据驱动渲染，不要为 18 个变体复制 JSX，也不得用绝对坐标还原 `375×668` 示例。
- 尺寸、间距、格子几何、区间延伸量与 `timePicker` 几何从 `componentTokens.calendar` 读取；颜色与排版只引用语义 token。
- 格子使用 `flex: 1` + `minWidth: 0` 等宽分配并配合 `gap: 4`，不得按 `45.57` 写死列宽。
- 区间延伸层使用绝对定位的 `View`（`left/right: -4`）并设置为不拦截触摸；容器不得设置 `overflow: 'hidden'`，否则延伸层会被裁掉。
- 标题、星期表头、`timePicker` 与 footer 固定在滚动容器之外，只有月份列表使用 `flex: 1` 的 `ScrollView`；面板高度取 `componentTokens.calendar.panelHeight`（`668`），宿主必须保证可用高度。
- 日期比较必须按本地年 / 月 / 日比较，不得直接比较时间戳，避免同一天的不同时刻被判为不同日期。
- 遮罩、动画、安全区与系统关闭行为由 `src/components/BottomSheet.tsx` 宿主负责。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5262` 获取最新结构、变量与截图；必要时继续读取组件集 `27213:17690` 与 `item/date` 组件集 `27205:14790`。
2. 确认 `type`、`format`、`timePicker` 取值，并核对该组合在 Figma 中确实存在。
3. 确认月份范围、周起始日、每一天的附加文案与禁用状态、今天的标记，以及月份标题与星期表头的本地化文案。
4. 将格子几何、状态配色、区间延伸、底部 Button 与 `timePicker` 映射到 `componentTokens.calendar`、语义 token 与统一 Button / 内部滚轮面板。
5. 对照 Figma 验证 `58` 标题行、`46` 星期表头、`16` 月份间距、`8` 标题间距、`60` 行高与 `8` / `4` 间距、四种 `format` 的垂直对齐、`select` / `select-start` / `select-end` / `hight-light` / `now` / `disabled` / `empty` 全部状态、`80` footer，以及 `timePicker` 的 `104` 内容区、`90` indicator 与 `32` mask。

### 项目实现现状

- 统一实现为 `src/components/Calendar.tsx`，尺寸与间距来自 `componentTokens.calendar`，关闭图标复用 `src/icons.tsx` 的 `CloseMIcon`。
- `type` 通过判别联合绑定值形状：`single` 为 `Date | undefined`，`multiple` 为 `readonly Date[]`，`range` 为 `{ start?, end? }`。选中值与时间值全部受控，组件不持久化业务值。
- 格子状态由 `resolveDateState` 按上方规则定序解析；区间中间段与两端的延伸层分别用 `bandFull` / `bandRight` / `bandLeft` 实现，延伸量取 `componentTokens.calendar.date.bandOverhang`（`4`，等于列间距）。
- 垂直对齐由 `alignByFormat` 按实际渲染的行数决定，而不是直接按 `format` 固定；`marginBottom: -2` 只加在后面还有一行内容的行上。
- 每一天的附加文案与禁用状态通过 `meta` 传入，键为本地时区的 `YYYY-MM-DD`；月份标题与星期表头文案由 `formatMonth` 与 `weekdayLabels` 注入，组件不内置任何语言包。
- 底部操作复用统一 `Button` 的 `size=large` + `shape=round` + `theme=primary` + `block`。该尺寸的几何（高 `48`、内边距 `20/12`、`H7 16/Semibold`）读取于本节点的 Button 实例 `27205:15150`，与 Button 规范页摘要一致；`large` 的仅图标形态仍未开放，详见 Button 的「项目实现现状」。
- `timePicker` 复用 `src/components/internal/WheelPanel.tsx`，只覆写 `contentHeight=104`、`maskHeight=32`、`indicatorTop=90`、`showActions=false`、`roundedTop=false`。分钟步进在 Figma 中没有定义，默认逐分钟并可由调用方覆盖。
- `firstDayOfWeek` 默认 `0`（周日起，与 Figma 当前定义一致），可切到周一起；切换时 `weekdayLabels` 的顺序必须由调用方同步调整。
- 已知设计缺口，扩展前必须先回到 Figma 核实：格子的按压 / hover 态、`select` 与 `now` / `disabled` 的组合、月份切换入口、确认按钮的禁用 / loading 态、`timePicker` 的分钟步进与可选时间范围，以及面板的遮罩与动效。
