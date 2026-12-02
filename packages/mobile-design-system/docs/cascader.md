## Cascader

### 当前结构摘要

- 权威入口为节点 `24386:5246`（图层名 `Cascader 级联选择器`），主组件集为 `27500:27380`。
- 主组件有 4 个 variant 轴：`theme=step|tab`、`step=1|2|3|4`、`subtitle=true|false`、`close-btn=true|false`，共 32 个变体。
- 面板为 `375×580`，顶部圆角 `12`，底色 `Color/grey/bg-color-container`，`overflow: hidden`。与 `375` 的展示宽度不同，`580` 是容器上的显式高度。
- Title 行基准高度 `58`（`26` 行高 + 上下各 `16` 内边距），标题居中并使用 `H6 18/26 Semibold` + `text/text-color-primary`；`close-M` 为 `24×24`，在 `375` 基准下绝对定位于 `left:335 / top:17`（即右内边距 `16`）。
- Figma Style 章节的「无标题级联选择器」是把整个 Title 层设为隐藏（`hidden=true`），不是独立的 variant 轴。因此关闭入口与标题同时存在或同时消失。
- `theme=step`：Steps 区块左右内边距 `16`、下内边距 `16`、底部 `0.5` 分割线；上内边距在有标题时为 `8`，标题层隐藏时为 `16`。
- Steps 的每一层为 `.master/vertical/dot`：圆点槽与内容的 auto layout 间距 `16`；圆点为 `8×8` 全圆角，上下留白 `7` 使其中心与 `22` 行高的标题中心对齐。已完成层级为 `Color/brand/brand-color` 描边空心圆点 + `1` 宽同色向下连接线 + `Body 14/22 Regular` + `text/text-color-primary` 文案 + 内容下内边距 `16`；当前层级为同色实心圆点、`Body 14/22 Semibold` + 品牌色文案、不渲染连接线也不加下内边距。每层标题行右侧都有 `16×16` 的 `chevron-right`。
- `theme=tab`：`Tabs 选项卡` 高 `48`、底色 `bg-color-container`、底部 `0.5` 分割线。每个 `item/normal-line` 高 `48`、左右内边距 `16`、文案居中；已完成层级为 `Body 14/22 Regular` + `text/text-color-primary`，当前层级为 `Body 14/22 Semibold` + 品牌色并在底部居中渲染 `16×3` 全圆角品牌色 `track`。`step=4` 的变体在容器上使用 `justify-end`，即层级溢出时靠右收拢以保证当前层级可见。
- Subtitle 区块基准高度 `50`（上内边距 `20` + `22` 行高 + 下内边距 `8`），左右内边距 `16`，文案使用 `Body 14/22 Regular` + `text/text-color-placeholder`。
- RadioGroup 的每行（`Radio 单选`）基准高度 `56`：左内边距 `16`，内部 Wrapper 右内边距 `16`、文案与勾选槽间距 `16`、`items-start`；文案区上下内边距 `16`，使用 `H7 16/24 Regular` + `text/text-color-primary`；勾选槽为 `24×24`，上内边距 `16`。行之间没有分割线。
- 行内勾选控件为 `item/unit/radio` 的 `theme=line`：选中态是品牌色勾形（`24` 视图框内的 `Union` 路径），未选中态导出为空图形。该 Radio 组件目前没有独立的权威节点登记在本文件中。
- 当前节点未定义：遮罩、弹出/收起动画、点击遮罩关闭、系统返回、安全区、行的按压态 / hover 态、选项的禁用态、加载态、`step>4`、`tab` 的滚动与溢出规则，以及最终提交入口（面板本身没有确认按钮）。

### 组件规则

- IMPORTANT：项目中的多级联动选择必须复用统一 Cascader，不得在页面里各自拼出「层级指示 + 单选列表」。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5246` 读取最新定义；本摘要不能替代 Figma 中的间距、排版、颜色与 variant 组合。
- 组件 API 必须围绕 `theme`、层级数组、`subtitle`、关闭入口与当前层级候选项建模。层级数量必须限制在 Figma 定义的 1–4 层内，不得开放更多层级。
- 关闭入口必须与标题绑定：没有标题时不得单独渲染 `close-M`，因为 Figma 的无标题形态是隐藏整个 Title 层。
- 层级推进、下一层数据加载、回退到上一层与最终提交由调用方受控。组件只渲染当前层级的候选项，不得在内部缓存层级栈或推断级联关系。
- 层级与候选项必须提供稳定 `id` 与稳定值，不得使用数组索引或显示文案兼作标识。
- `theme=step` 与 `theme=tab` 只改变层级指示的呈现方式，不得同时修改 Subtitle、RadioGroup 的间距与排版。
- 已完成层级与当前层级的区分必须同时体现在排版与颜色上（Regular + 主文本色 vs Semibold + 品牌色），不得只靠颜色或只靠字重。`step` 的连接线必须与圆点中心对齐，且当前层级不渲染后续连接线。
- 行内勾选控件必须使用 `theme=line` 的勾形，未选中时渲染同尺寸空槽位以保持行内对齐；不得改用圆形 radio、字符或业务 SVG 替代。该控件目前只在 Cascader 内实现，其他场景需要单选行时应先读取 Radio 的权威节点并抽成统一组件。
- 面板本身没有确认按钮。需要显式提交时应先确认对应设计，不得在组件内自行追加底部操作区。
- 未在 Figma 定义的遮罩、动效、按压态、禁用态、加载态不得自行补值。

### 可访问性与交互

- 面板必须有可读名称：有标题时取标题，无标题时由调用方提供等价的 accessibility label。
- 关闭入口必须是独立按钮并有明确动作名称；`24×24` 图形不等于触控热区，必须在不改变视觉布局的前提下扩展热区。
- 候选项必须暴露 `radio` 角色与选中状态，并保持逐项可聚焦；选中状态不得只依赖勾形图标的视觉。
- 可回退的层级必须暴露为可操作控件并有明确名称；不可回退的层级（通常是当前层级）不得被错误地暴露为可点击。
- `chevron-right` 与勾选图形属于装饰元素，必须从无障碍树中隐藏。
- 候选项列表溢出时必须可滚动，且 Title、层级指示与 Subtitle 不随列表滚出视口。

### React Native / Expo 实现约束

- 层级指示与候选项分别使用单一 `Pressable` 渲染，不要为 32 个变体复制 JSX，也不得用绝对坐标还原 `375` 示例。
- 尺寸、内边距、圆点几何、连接线宽度与指示条尺寸从 `componentTokens.cascader` 读取；颜色与排版只引用语义 token。
- 连接线使用 `flex: 1` 的 `1` 宽 `View` 填满圆点下方的剩余高度，由已完成层级的 `16` 下内边距提供长度；不得写死 `16` 的线长。
- `theme=tab` 使用横向 `ScrollView` 表达 Figma `justify-end` 的「保证当前层级可见」意图，不得按 `375` 写死行宽。
- 候选项列表使用 `flex: 1` 的 `ScrollView`；面板高度取 `componentTokens.cascader.panelHeight`（`580`），宿主必须保证可用高度。
- 遮罩、动画、安全区与系统关闭行为由 `src/components/BottomSheet.tsx` 宿主负责。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5246` 获取最新结构、变量与截图；必要时继续读取组件集 `27500:27380`。
2. 确认 `theme`、层级数量（1–4）、是否显示说明行与关闭入口，并核对该组合在 Figma 中确实存在。
3. 确认每个层级的稳定 id、显示文案（已选值或待选提示）、是否可回退，以及当前层级的候选项与受控选中值。
4. 将排版、颜色、圆点、连接线、指示条与勾选图形映射到 `componentTokens.cascader`、语义 token 与包内 `ChevronRightIcon` / `RadioLineCheckIcon`。
5. 对照 Figma 验证 `58` 标题行、Steps 的 `8` / `16` 上内边距、`8` 圆点与 `7` 留白、`16` 间距、`50` 说明行、`48` tab 高度与 `16×3` 指示条、`56` 行高、`24` 勾选槽，以及触控热区与无障碍状态。

### 项目实现现状

- 统一实现为 `src/components/Cascader.tsx`，尺寸与间距来自 `componentTokens.cascader`，图标来自 `src/icons.tsx` 的 `ChevronRightIcon`、`RadioLineCheckIcon` 与既有 `CloseMIcon`。
- `CloseMIcon` 复用既有的 `22` 视图框实现。该节点导出的是 `24` 视图框版本，但两者的 X 图形都占视图框的 `50%`，按 `24×24` 渲染结果一致，因此没有新增重复资产。
- 层级数量由 `CascaderSteps` 元组联合在类型层限制为 1–4；数组最后一项即当前层级。
- 标题与关闭入口通过判别联合绑定：没有 `title` 时无法传入 `onClose`，对应 Figma 隐藏整个 Title 层的处理。
- 当前层级的选中值受控（`value` + `onChange`），层级推进与数据加载由调用方负责；组件不保存层级栈。
- `theme=tab` 使用横向滚动承载 Figma `step=4` 变体的 `justify-end` 意图；`theme=step` 的连接线由已完成层级的下内边距撑开。
- 已知设计缺口，扩展前必须先回到 Figma 核实：行的按压 / hover 态、选项禁用态与加载态、`step>4`、Radio 的独立权威节点与完整状态矩阵，以及面板的遮罩、动效与提交入口。
