## Checkbox / CheckboxGroup

### 当前结构摘要

- Checkbox 主组件集为 `27502:32567`，indicator 组件集为 `26871:11521`，CheckboxGroup 组件集为 `27754:31622`；权威入口仍为节点 `24386:5247`。
- Checkbox 支持 `placement=left/right`、`checked`、`indeterminate`、`disabled`、是否显示扩展内容，以及 `check circle`、`check`、`customize` 三种 indicator theme。
- 普通行基准高度为 `56`，带描述行基准高度为 `82`；Figma 中的 `375` 是展示宽度，不是固定组件宽度。行左侧基准内边距为 `16`，indicator 为 `24×24`，indicator 与内容间距为 `8`，内容上下和右侧内边距为 `16`。
- 标题与描述间距为 `4`；标题使用 `Title 16/24 Regular`，描述使用 `Body 14/22 Regular`。内容区底部使用 `0.5` 分割线，分割线只属于内容区域，不穿过 indicator 区域。
- 标题、描述、禁用文字、分割线、indicator 默认/禁用状态分别映射到 `text/primary`、`text/secondary`、`text/disabled`、`Color/grey/component-stroke` 与品牌状态 token。
- 默认 check glyph 的基准包围盒约为 `18.5758×12.7634`；mixed glyph 基准为 `12×1.5`。`check circle` 使用 `24×24` indicator 槽位：unchecked 为描边圆，checked 使用品牌色 `check-circle-filled` 填充态，mixed 使用品牌色 `minus-circle-filled` 填充态。三种状态的圆必须等直径——填充态 SVG 在 `24×24` 视图框内画的是直径 `21` 的圆，因此 unchecked 描边圆取 `componentTokens.checkbox.circleIndicatorDiameter`（`21`）并在槽位内居中，不得直接用 `24` 撑满槽位。
- CheckboxGroup 是稳定 items 数据驱动的一组 Checkbox，不是独立重画的组合控件；每一项继续保留自身标题、描述、禁用状态和可访问焦点。

### 组件规则

- IMPORTANT：项目中的多选行为必须复用统一 Checkbox 或 CheckboxGroup，不得在列表、表单或筛选页面中自行绘制勾选图形和行结构。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5247` 读取最新结构、变量与截图；本摘要不能替代 Figma 中的 indicator 几何、间距、排版和状态 token。
- Checkbox 使用受控 `checked`、`indeterminate`、`disabled` 和 `onChange`。mixed 必须作为明确状态传入，不得只通过图标或透明度推导；组件类型应阻止 `checked=false + indeterminate=true` 等无效组合。
- `placement` 只允许 `left` 或 `right`，切换位置时必须同步调整内容和 indicator 的排列及边距，不能通过绝对坐标移动图标。
- 普通行和带描述行应由内容自然达到 `56` / `82` 的基准高度；动态字体导致内容增高时不得裁切、缩放字号或固定整行高度。
- `check` 与 `check circle` 的 normal、mixed、disabled 状态必须使用集中式语义 token；不得复用带固定颜色的业务状态 SVG，也不得在组件内写裸色值。
- `customize` 必须通过受控 render prop 提供，并接收当前 checked、indeterminate、disabled 状态；调用方不得借此绕过行布局、触控或可访问语义。
- CheckboxGroup 必须接收带稳定 `id` 的 items、`string | number` 稳定值和受控选中值；不得使用数组索引作为 key，也不得以每次渲染重建的对象引用作为 value。组级 disabled 与项级 disabled 应合并，禁用项不得改变值。
- Group 只能复用单一 Checkbox 实现 indicator、行布局和状态，不得为分组场景复制 JSX 或维护另一套颜色与尺寸。

### 可访问性与交互

- Checkbox 必须暴露 `checkbox` 角色，并通过 accessibility state 表达 checked、mixed 和 disabled；mixed 不得只依赖横线或颜色传达。
- 可访问名称默认来自 label；业务可补充明确的 accessibility label 与 hint。description 不应造成标题重复朗读。
- indicator 及其 check/mixed glyph 属于装饰内容，应从无障碍树中隐藏；整行作为单一控件提供足够触控区域。
- disabled 状态不得触发 `onChange`。CheckboxGroup 的每一项必须保持独立可聚焦，不得把整组压成一个无法逐项操作的可访问元素。

### React Native / Expo 实现约束

- 使用单一 `Pressable` 渲染整行，indicator、标题和描述位于同一布局流中；不得用固定屏幕坐标还原 `375` 示例。
- indicator 几何应由集中式 component token 和项目 SVG/React Native 图形能力生成，颜色只来自主题 token；不得用字符或第三方 icon package 模拟 check、mixed。
- CheckboxGroup 使用稳定 items 数组渲染，并以值相等规则增删受控选中值；不得在组件内部保存与外部不同步的选择状态。
- 带描述、长文案、动态字体和左右 placement 均需保持内容可达；分割线应跟随内容区域增高而自然定位。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5247` 获取 Checkbox、indicator 与 CheckboxGroup 最新定义。
2. 确认 placement、checked、indeterminate、disabled、content 和 icon theme，并排除无效状态组合。
3. 将标题、描述、禁用色、品牌状态、分割线和 indicator 几何映射到集中式 token；自定义 indicator 必须确认设计来源。
4. 使用统一 Checkbox 组合 CheckboxGroup，并为每项提供稳定 id、可读名称和明确值。
5. 对照 Figma 验证 `56/82` 基准高度、`24` indicator、`8/16/4` 间距、`0.5` 分割线、左右布局及所有 normal/mixed/disabled 状态。

### 项目实现现状

- 统一实现为 `src/components/Checkbox.tsx`，导出 `Checkbox` 与 `CheckboxGroup`；`variant` 支持 `row`（Figma 基准行）、`inline`（无行内边距与分割线的紧凑行，用于「全选」等行内控件）与 `card`（带描边、圆角与左上角勾选角标的卡片行）。尺寸来自 `componentTokens.checkbox`。
- `card` 与 `inline` 变体来自页面组合需要，Figma 未定义对应轴；扩展前请先回到 Figma 核实。

### BottomSheet 宿主

- 宿主实现为 `src/components/BottomSheet.tsx`，负责遮罩淡入、面板从底部滑入、`reduceMotion` 降级与系统返回；面板本体（Picker、ActionSheet、DateTimePicker、Cascader、Calendar 及业务面板）只负责静态内容。
- `surface` 决定宿主是否铺底色：`container`（默认）铺 `bg-color-container`，让面板与安全区留白连成一片白底；`transparent` 不铺底色。**面板自带顶部圆角时必须用 `transparent`**，否则宿主的直角白底会盖在圆角外侧，使圆角在遮罩上看不出来。
- 动效时长与曲线目前 Figma 未定义，属于待补齐的设计缺口。
