## Progress

### 当前结构摘要

- 权威入口为规范页 `24386:5271`，组件集为 `27306:20607`，共 40 个已发布变体：`theme`（`line` / `plump` / `circle` / `micro` / `button`）× `status`（`active` / `success` / `warning` / `error`）× `label`（`true` / `false`）。
- 规范页按类型划分为 `Line 线性进度条`、`Plump 百分比内显`、`Circle 环形进度条`、`Micro Circle 微型环形进度条`、`Button 按钮进度`、`Micro Button 微型按钮进度`，状态区按 `Primary` / `Warning` / `Danger` / `Success` 四组展示。
- 四个 `status` 统一映射到 `Color/brand/brand-color`、`Color/success/success-color`、`Color/warning/warning-color`、`Color/error/error-color`；轨道底色统一为 `Color/grey/component-stroke`。轨道与填充都是胶囊圆角。
- `theme=line`：轨道与填充高 `6`。`label=false` 时整体高 `6`；`label=true` 时整体高 `22`，轨道与右侧内容的 auto layout 间距为 `8`，右侧槽固定宽 `36`。`status=active` 的右侧是 `Body 14/Regular` + `text/text-color-primary` 的右对齐百分比文案；`success` / `warning` / `error` 的右侧是 `36×22` 居中图标槽，内含 `20` 的 `check-circle-filled` / `warning-circle-filled` / `close-circle-filled`，图标取对应状态色。
- `theme=plump`：整体高 `20`，百分比文案内显在填充条右端内侧 `8`，使用 `Foot 12/Semibold` + `text/text-color-white`。进度过低时节点另有 `progress<10%` 形态把文案移到填充条外侧并改为深色；该形态只给了示意，没有给出触发阈值，且 mock 里的填充色是未绑定变量的裸值 `#0052d9`。
- `theme=circle` 基准 `112×112`，`theme=micro` 基准 `24×24`，两者在节点中以整段矢量导出，没有拆出半径、线宽与起始角等参数。
- `theme=button` 基准 `343×48`、圆角 `radius/radius-medium`，底色直接取状态色，`label=true` 时居中显示 `H7 16/Semibold` 白色文案或 `24` 的 `check` / `warning` / `close-M` 图标。
- 节点中的 `343` 是展示基准宽度，`pr-[64px]` 一类的右内边距是 mock 用来画出 80% 的手段，不是 token。
- 该节点只定义静态进度形态，没有定义进度推进的动效时长与曲线、不确定进度（indeterminate）、进度回退，也没有定义 `button` 形态的点击与禁用行为。

### 组件规则

- IMPORTANT：项目中的进度表达必须复用统一 Progress 及 Figma 已定义的 theme、status 和 label 组合，不得在业务页面自行拼轨道、填充条和百分比文案。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5271` 读取最新定义；本摘要不能替代 Figma 中的尺寸、排版、颜色和图标。
- 组件 API 应围绕 `theme`、`status`、`label` 和百分比值建模，并阻止 Figma 未定义的组合。
- 百分比必须由调用方受控传入并收敛到 `0–100`；组件不得自行推进进度、不得在内部保存业务进度值。
- 四个 status 必须成套使用对应语义色，`label=true` 的非 active 状态必须使用对应状态图标；不得用 opacity 或自定义色推导状态。
- `343` 是展示基准宽度，实现应填满父容器可用宽度；不得把 `343` 或 mock 的右内边距写进组件样式。
- 轨道需裁剪填充条溢出，保证填充条在 `0%` 与 `100%` 两端都与胶囊圆角贴合。
- 未在该节点定义的动效、indeterminate 形态与 `button` 形态的交互不得自行补值，需要时先读取对应设计或补充设计系统定义。

### 可访问性与交互

- Progress 应暴露为进度语义并提供最小值、最大值与当前值，使辅助技术能朗读完成度。
- `label=false` 没有可读文案，必须由调用方提供可访问名称；`label=true` 的百分比文案已可读，不应再重复朗读。
- 状态图标属于装饰元素，必须从无障碍树中隐藏；状态差异不得仅依赖颜色，应结合图标或上下文文案表达。
- 进度条本身不是可交互控件，不得暴露为按钮；`theme=button` 若承载点击，交互语义应由承载它的 Button 负责。
- 放在对话框中表示阻塞性操作时，宿主需负责「进行中不可关闭」等约束；Progress 不代为管理。

### React Native / Expo 实现约束

- 轨道与填充条用普通 `View` + 百分比宽度实现，尺寸与间距从 `componentTokens.progress` 读取，颜色与排版只引用语义 token。
- 轨道设置 `overflow: 'hidden'` 并与填充条共用胶囊圆角，避免 `0%` / `100%` 两端出现方角或溢出。
- 状态图标复用包内 `src/icons.tsx` 的 `CheckCircleFilledIcon` / `WarningCircleFilledIcon` / `CloseCircleFilledIcon`，通过 `currentColor` 继承状态色。
- 百分比文案与图标槽固定宽 `36` 且不参与收缩，轨道用 `flex: 1` + `minWidth: 0` 吸收剩余宽度。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5271` 获取 Progress 最新结构、变量与截图；必要时继续读取组件集 `27306:20607`。
2. 确认 theme、status、是否显示 label，以及百分比的数据来源。
3. 将轨道高度、间距、右侧槽宽、排版、状态色与状态图标映射到项目已有 token 与包内图标；缺失定义时先回到 Figma 核实。
4. 由调用方受控百分比，并为 `label=false` 的场景提供可访问名称。
5. 对照 Figma 验证 `6` 轨道高、`22` 带 label 行高、`8` 间距、`36` 右侧槽宽、四种状态色与图标，以及 `0%` / `100%` 两端的圆角表现。

### 项目实现现状

包内实现为 `src/components/Progress.tsx`。Figma 组件集共 40 个变体，当前代码只覆盖已读取确认的子集：

| 轴 | Figma 定义 | 代码已实现 |
| --- | --- | --- |
| `theme` | line / plump / circle / micro / button | 仅 `line` |
| `status` | active / success / warning / error | 全部 |
| `label` | true / false | 全部 |

- `theme=plump` 未开放：`progress<10%` 形态缺少触发阈值定义，且 mock 中混入了未绑定变量的裸色值 `#0052d9`，开放前必须先回到 Figma 核实。
- `theme=circle` / `micro` 未开放：节点以整段矢量导出，没有给出半径、线宽与起始角，无法在不臆造参数的情况下用 `react-native-svg` 还原。
- `theme=button` 未开放：需要先确认它与统一 Button 的关系（是 Button 的一种状态还是独立组件）以及点击 / 禁用行为。
- `close-circle-filled` 在该节点的实例带有 `0.9` 图层不透明度，但该值未绑定变量、项目既有同名资产也是满不透明度，因此按状态色满不透明渲染。
- 已知设计缺口，扩展前必须先回到 Figma 核实：进度推进的动效时长与曲线、indeterminate 形态、进度回退表现。
