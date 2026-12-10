## Dialog

### 当前结构摘要

- Dialog 定义包含 `Feedback Dialog` 反馈类、`Confirmation Dialog` 确认类、`Dialog with Input` 输入类、`Dialog with Image` 带图片类。
- 样式包含 `Text Button` 文字按钮、`Horizontal Base Button` 水平基础按钮、`Vertical Base Button` 垂直基础按钮，以及可选关闭按钮。
- 当前移动端基准宽度为 `311`；内容区左右内边距为 `24`。这是该组件节点的基准值，适配其他视口时不得自行改变视觉比例，应以对应设计稿为准。
- 标题与正文内容可分别显示或隐藏；输入区域可选；图片可位于 `top` 或 `middle`。
- Footer 支持确认按钮和取消按钮分别显示或隐藏，双按钮支持 `horizontal` / `vertical` 布局，按钮主题支持 `base` / `text`。
- 长内容示例包含独立滚动区域；底部操作区应保持可访问，不得因正文溢出而被挤出弹窗。

### 组件规则

- IMPORTANT：项目中的弹窗必须复用统一 Dialog 组件及其既有变体，不得为反馈、确认、输入或图片场景分别复制一套弹窗结构。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5278` 读取最新定义；本摘要不能替代 Figma 中的尺寸、圆角、阴影、排版、颜色和间距 token。
- Dialog 应以可组合区域建模：title、content/description、input、image、footer、close button。未启用的区域不应保留空白占位。
- 图片位置仅使用 Figma 已定义的 `top` / `middle` 变体；如设计稿需要其他位置，应先确认或扩展设计系统定义。
- Footer 必须显式表达 `confirm`、`cancel`、`buttonLayout`（horizontal / vertical）和 `buttonTheme`（base / text），不得通过按钮数量或文案隐式猜测布局。
- 只有一个操作时使用对应的单按钮变体；有两个操作时按设计选择水平或垂直布局。不得为容纳长文案而随意缩小字号或压缩按钮间距。
- 标题、正文和按钮排版必须使用 Typography token；背景、遮罩、文本、边框和交互状态必须使用 Color 语义 token；关闭图标必须来自 Icon 规范。
- 输入类 Dialog 必须复用项目统一输入组件，并确保键盘弹出后当前输入和操作按钮仍可访问。
- 带图片 Dialog 必须复用设计指定图片资源和裁切方式，保持 Figma 中的宽高比；不得使用占位图或相似图片替代。
- 正文超出设计允许高度时，仅正文区域滚动，标题、关闭按钮和 Footer 的固定/滚动行为必须与 Figma 对应变体一致。
- 关闭按钮是显式变体。未显示关闭按钮不代表可以默认点击遮罩关闭；遮罩点击、系统返回键和其他 dismiss 行为若设计未说明，必须向用户确认，不能自行假设。
- 异步确认操作应避免重复提交，并为 loading/disabled/error 状态使用设计系统已有状态；若 Figma 未定义对应状态，应先提出设计缺口。

### 可访问性与交互

- 打开 Dialog 时应将辅助技术焦点移动到弹窗；弹窗显示期间，背景内容不得被误操作。
- 标题应作为弹窗的可访问名称；无标题变体必须由调用方提供等价的 accessibility label。
- 所有操作按钮必须使用明确、可读的动作文案；不得只用颜色或图标区分确认与取消。
- 关闭图标按钮必须提供可访问标签，并使用足够的触控区域；`22×22` 图形示例不等于最终触控热区。
- 关闭或完成操作后，应把焦点合理返回触发弹窗的控件。

### React Native / Expo 实现约束

- 使用单一受控可见性状态管理 Dialog；关闭、取消、确认和系统返回事件应通过清晰的回调向调用方传递。
- 使用 React Native 可访问的 Modal/Dialog 语义与焦点管理，不要以普通绝对定位 View 代替完整模态行为。
- 适配安全区、软键盘和小屏幕；不得通过整体缩放 Dialog 来规避溢出。
- 组件 API 应围绕 Figma 变体建模，避免暴露可任意组合并破坏设计系统的底层样式参数。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5278` 获取 Dialog 最新组件结构与截图。
2. 确认场景类型、title/content/input/image/close 配置及 Footer 按钮组合。
3. 将字体、颜色、图标、按钮和输入框映射到项目已有设计 token 与组件。
4. 实现长内容、键盘、异步操作和关闭路径，不添加 Figma 未定义的视觉变体。
5. 对照 Figma 验证尺寸、布局、图片位置、按钮主题和所有启用状态，并完成可访问性检查。

### 项目实现现状

包内实现为 `src/components/Dialog.tsx`。`item/footer` 组件集（节点 `27360:21896`）共 9 个变体，当前只开放已读取确认的两个：

| footer 变体 | Figma 节点 | 代码已实现 |
| --- | --- | --- |
| `confirm-btn=true, cancel-btn=true, button-layout=vertical, button-theme=base` | `27360:21892` | 已实现 |
| `confirm-btn=true, cancel-btn=true, button-layout=horizontal, button-theme=base` | `27360:21894` | 已实现 |
| `confirm-btn=true, cancel-btn=false, button-theme=base` | `27360:21891` | 已实现 |
| `confirm-btn=true, cancel-btn=true, button-layout=horizontal, button-theme=text` | `27360:21890` | 已实现（读取于 2026-12-09）：顶部 `0.5` `component-stroke` 分割线；两个等宽文字按钮高 `56`（内边距 `20/16`、`H7 16/Semibold`），取消 `text-color-primary`、确认 `text-color-brand`，中间为 Divider 垂直线（长 `56`）；footer 无内边距，内容区补 `24` 下内边距。Figma 未定义按压态，沿用 `0.72` 透明度 |
| 其余 `button-theme=text` 变体、仅 `cancel-btn=true`、两个按钮都隐藏 | `27360:21888` / `27360:21893` / `27360:21887` / `27360:21889` / `27360:21902` | 未实现 |

- 双按钮两种布局的**顺序相反**：`vertical` 确认在上、取消在下；`horizontal` 取消在左、确认在右，两个按钮等宽分配剩余宽度（`flex:1`），间距与内边距同为 `12` / `24`。实现按布局组装渲染顺序，不得写死。

- 单按钮变体 footer 高 `88`（`24` 内边距 + `40` 按钮 + `24` 内边距），按钮占满内容宽度，Figma 中没有 `button-layout` 轴。
- 两个已实现变体用判别联合区分：双按钮必须同时提供 `buttonLayout: 'vertical'`、`cancel` 与 `confirm`；单按钮只提供 `confirm`，类型上不接受 `buttonLayout` 和 `cancel`。
- `description` 对应 Figma 的 `content` 轴。传字符串时按 `H7 16/Regular` + `text-color-secondary` 居中渲染；也接受节点，用于正文本身是组合内容的场景（如进度条 + 状态行），两种形式都落在标题下方 `8` 间距的内容流里。`children` 另走独立的正文滚动区（上下内边距各 `24`），两者用途不同不要混用。
- Dialog 组件节点的每个变体都带 footer，由 footer 的 `24` 内边距提供卡片下留白。既没有 footer 也没有 `children` 的卡片（如远程呼梯进程页 `19721:216005` 的 `py-32`）在该节点中没有对应变体，实现让 header 补一个与顶部对称的下内边距：带关闭按钮时 `24`，不带时 `32`（此时顶部也取 `32`）。
- 关闭按钮是独立的 `close` 轴，不影响内容区内边距：带 footer 的变体无论有没有关闭按钮，内容区顶部内边距都是 `24`（无关闭按钮且正文独立滚动的变体见节点 `27360:22420`）。上一条的 `32` 只属于「无 footer 且无 `children`」的孤立卡片。
- `children` 的正文滚动区按长内容变体（节点 `27360:22420`）的 `scrollbar` 自绘滚动指示条：宽 `4`、圆角 `2`、`component-border` 50% 透明度、距卡片右边缘 `16`，并关掉平台自带的滚动条避免两条叠加。Figma 给的 `64` 长度是该示例内容量下的静态结果，实现按「可视高度 / 内容高度」等比计算并约定一个下限；指示条是纯装饰，从无障碍树中隐藏且不吃触摸事件。
- `contentBehavior=fit` 的卡片贴合内容，最大高度取该长内容变体节点自身的 `400`，超出后只滚动正文区；`contentBehavior=scroll` 仍为固定 `540`（`components/DeviceDynamicsDialog.tsx` 在用）。`400` 的上限覆盖了卡片的 `86%` 视口保护，因此假定视口高度大于 `400`。
- `visible` 转 false 后 `Modal` 还有 250ms 淡出。调用方普遍把「显示哪份内容」和 `visible` 绑在同一份状态上，因此组件会锁存最后一次可见时的内容（title / description / children / footer / close 按钮）并在淡出期间继续渲染，避免淡出播放的是一张被清空的空白卡片。
- `input` 轴已实现 `title=true, content=false, input=true`（节点 `27360:22227`，读取于 2026-12-09）：通过 `input`（`DialogInput`：`placeholder`、`value`、`onChangeText`、可选 `accessibilityLabel`）开启。输入框位于标题（及正文）下方，间距 `16`；`bg-color-component` 底、圆角 `radius-medium`（`6`）、内边距 `16/12`、`H7 16/Regular`，占位文字 `text-color-placeholder`，输入文字 `text-color-primary`，光标为品牌色。带输入框时内容区顶部内边距为 `32`（该变体的 `wrapper` 为 `pt-32 / pb-24`；`pb-24` 由 footer 的 `24` 内边距承担）。Figma 只定义了单行静置态，没有聚焦描边、错误、字数限制、多行等状态；网页端去掉了浏览器默认聚焦轮廓。卡片用 `KeyboardAvoidingView` 避让软键盘（iOS `padding`，Android 依赖系统调整窗口，未在真机验证）。
  - 输入类示例（`27360:22499` / `27360:22500`）的 footer 为 `button-theme=text`。当前用法：AI故障分析页「不准确」反馈（`components/AiFeedbackButtons.tsx`）。
  - `27360:22499` 为 `content=true`：标题与正文为一组（间距 `8`），该组与输入框间距 `16`；实现中标题与正文包在 `titleGroup` 里，`description` 与 `input` 可同时使用。
  - 本包尚无统一 Input 组件（见注册表「输入框 Input」），输入框样式暂时内置在 Dialog 中；落地 Input 组件后应改为复用。
- `image` 轴尚未实现；扩展前必须先回到 Figma 核实。
