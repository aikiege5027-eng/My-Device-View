# 项目整体设计规范

本文件是本项目设计规范的统一入口，默认在项目会话中始终生效。后续新增的设计规范应继续登记在本文件中，或通过 `#[[file:<相对路径>]]` 引用拆分后的专题规范。

## 规范优先级

1. 下方登记的 Figma 节点是设计定义的唯一权威来源（Source of Truth）。
2. 实现设计稿前，应读取对应 Figma 节点的最新定义；不得仅依赖本文件中的摘要或历史截图。
3. 若代码现状、本文件摘要与 Figma 最新定义冲突，以 Figma 最新定义为准，并同步更新项目 token 和本文件摘要。
4. 不得臆造缺失的字体、颜色或状态值；无法获取定义时应明确说明并向用户确认。

## 规范来源注册表

| 分类 | 权威来源 | Figma 节点 | 当前基线 |
| --- | --- | --- | --- |
| 字体 Typography | [Design Token China · Typography](https://www.figma.com/design/vuD3onrb6PS5UtMrGdgbrA/Design-Token-China?node-id=184-1388&t=HO0LwfnZeh3k3axW-1) | `184:1388` | Figma 页面显示 Version 2.0.0，Last updated 2025-08-05 |
| 颜色 Color | [Design Token China · Color](https://www.figma.com/design/vuD3onrb6PS5UtMrGdgbrA/Design-Token-China?node-id=3477-5033&t=HO0LwfnZeh3k3axW-1) | `3477:5033` | Figma 页面显示 Version 2.0，Last updated 2025-06-07 |
| 图标 Icon | [Design Token China · Icon](https://www.figma.com/design/vuD3onrb6PS5UtMrGdgbrA/Design-Token-China?node-id=2371-26&t=HO0LwfnZeh3k3axW-1) | `2371:26` | 以 Figma 节点当前发布定义为准 |
| 按钮 Button | [China Design System for Mobile · Button](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24317-5233) | `24317:5233` | 以 Figma 节点当前发布定义为准 |
| 多选框 Checkbox | [China Design System for Mobile · Checkbox](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5247) | `24386:5247` | 以 Figma 节点当前发布定义为准，读取于 2026-09-04 |
| 悬浮按钮 Fab | [China Design System for Mobile · Fab](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24385-5234) | 规范页 `24385:5234`、组件集 `26616:6104` | 当前包含 64 个变体（`size` × `theme` × `shape` × `text`），读取于 2026-10-10；项目实现见 `src/components/Fab.tsx` |
| 选择器 Picker | [China Design System for Mobile · Picker](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5250) | `24386:5250` | 当前包含 1–4 列及有/无标题共 8 个变体，读取于 2026-09-04；项目实现见 `src/components/Picker.tsx` |
| 动作面板 ActionSheet | [China Design System for Mobile · ActionSheet](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5277) | 规范页 `24386:5277`、组件集 `27454:30291`、`item/action-cell` `27454:29041`、`item/action-des` `27454:29431` | 当前包含 64 个变体（`align` × `cancel` × `description` × `item` × `theme`），读取于 2026-10-09；项目实现见 `src/components/ActionSheet.tsx` |
| 时间选择器 DateTimePicker | [China Design System for Mobile · DateTimePicker](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5248) | 规范页 `24386:5248`、组件集 `27227:19113`、`item/datetime-option` `27227:18734` | 当前包含 10 个 `mode` × 有/无标题共 20 个变体，读取于 2026-10-09；项目实现见 `src/components/DateTimePicker.tsx` |
| 级联选择器 Cascader | [China Design System for Mobile · Cascader](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5246) | 规范页 `24386:5246`、组件集 `27500:27380` | 当前包含 32 个变体（`theme` × `step` × `subtitle` × `close-btn`），读取于 2026-10-09；项目实现见 `src/components/Cascader.tsx` |
| 日历 Calendar | [China Design System for Mobile · Calendar](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5262) | 规范页 `24386:5262`、组件集 `27213:17690`、`item/date` `27205:14790` | 当前包含 18 个变体（`type` × `format` × `timePicker`）与 38 个 `item/date` 状态组合，读取于 2026-10-09；项目实现见 `src/components/Calendar.tsx` |
| 标签 Tag | [China Design System for Mobile · Tag](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5275) | `24386:5275` | 以 Figma 节点当前发布定义为准，读取于 2026-09-04 |
| 输入框 Input | [China Design System for Mobile · Input](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5249) | 规范页 `24386:5249`、`Extension 特殊样式`（标签外置输入框）组件集 `21293:905` | 本包尚未实现 Input 组件。当前只读取了 `Extension` 无标签/无图标/无单位一列的 `state=Default`（`21305:786`）与 `state=action` / `state=fill`（`21305:792` / `21305:800`），读取于 2026-10-10：静置态为 `1` 的 `component-border` 描边；激活态为 `1.5` 的 `brand-color` 描边 + `Light/Shadow/1`（`0 2 5 rgba(0,0,0,0.1)`）+ 品牌色输入线（即文本光标）。其余变体、尺寸档与 `Finish` / `error` 状态尚未读取。页面侧实现见消费项目 `components/FaultMessageFilterView.tsx` |
| 侧边栏 SideBar | [China Design System for Mobile · SideBar](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24787-18812) | 规范页 `24787:18812`、组件集 `27264:20884`、`item/line` `24787:18927`、`item/tag` `27264:20748` | 主组件集 4 个变体（`theme` × `icon`），两个 item 组件集各 12 个变体（`select` × `badge` × `icon` × `disable`），读取于 2026-10-10；项目实现见 `src/components/SideBar.tsx` |
| 单选框 Radio | [China Design System for web · Radio](https://www.figma.com/design/b5cc1y3jzLmOQkpa8vz5AX/China-Design-system-for-web?node-id=43606-304677) | 规范页 `43606:304677`、`item/unit/radio` `43606:305577`、`Radio 单选` `43606:305593`、`Radio-Group` `43606:305609`、`radioButton-Group` `43606:304883`、单项 `.master/radioGroup` `43606:304792` | 来自 Web 设计系统文件（移动端文件无 Radio）；按钮组为 `variants`（outline / default-filled / primary-filled）× 3 尺寸 × 2–8 项，读取于 2026-12-04；项目实现见 `src/components/Radio.tsx`、`docs/radio.md` |
| 选项卡 Tabs | [China Design System for Mobile · Tabs](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5243) | 规范页 `24386:5243`、组件集 `27382:26465`、`item/*` 8 个行组件集（见 `docs/tabs.md`） | 当前包含 272 个变体（`theme` × `size` × `item` × `icon` × `bottomline` × `isometric`），读取于 2026-12-04；项目实现见 `src/components/Tabs.tsx` |
| 折叠面板 Collapse | [China Design System for Mobile · Collapse](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5265) | `24386:5265` | 当前包含 Collapse 16 个变体与 CollapseGroup 8 个变体，读取于 2026-09-09；项目实现见 `src/components/Collapse.tsx` |
| 弹窗 Dialog | [China Design System for Mobile · Dialog](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5278) | `24386:5278` | 以 Figma 节点当前发布定义为准 |
| 分割线 Divider | [China Design System for Mobile · Divider](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24385-5233) | 规范页 `24385:5233`、组件集 `26625:6299`、用例说明 `24387:5960` | 当前包含 10 个变体（`dashed` × `layout` × `align` × `content`），读取于 2026-09-10；项目实现见 `src/components/Divider.tsx` |
| 步骤条 Steps | [China Design System for Mobile · Steps](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5241) | `24386:5241` | 以 Figma 节点当前发布定义为准 |
| 进度条 Progress | [China Design System for Mobile · Progress](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=24386-5271) | 规范页 `24386:5271`、组件集 `27306:20607` | 当前包含 40 个变体（`theme` × `status` × `label`），读取于 2026-10-10；项目实现见 `src/components/Progress.tsx`，仅开放 `theme=line` |
| 页面模板 Page Template | [My Device View · Page Temple](https://www.figma.com/design/HKQhWrp0DNySYHyfHRNMZ8/My-Device-View?node-id=20107-7271&t=UWZ88wXpC4izkJcg-1) | `20107:7271` | 当前包含 4 个移动端操作区模板，读取于 2026-09-04 |
| 导航栏 NavBar | [China Design System for Mobile · NavBar 导航栏 - H5](https://www.figma.com/design/EwHKttY9aJIOS7TM3RqGoW/China-Design-system-for-mobile?node-id=27445-26679) | `27445:26679` | 当前包含 12 个变体（`title` × `leftArrow` × `homeIcon` × `size` × `type` × `search` × `close`），读取于 2026-11-30；项目实现见 `src/components/NavBar.tsx` |
| 折线图 LineChart | [China Data Visualization · 折线图 LineChart](https://www.figma.com/design/f4nG73gc9qgxn2vwk0GElY/China-Data-Visualization?node-id=202-2) | `202:2`；Light 画板 `212:10931` 对应 Dark、`212:7833` 对应 Light；展示卡片实例如基础 `2277:5957`、堆叠 `212:8227`、区域高亮 `212:9064`、X 轴对称 `212:9069`、上下 X 轴 `212:9475` | 当前包含 12 种形态 × Light / Dark，读取于 2026-11-30；项目实现见 `src/charts/LineChart.tsx` |
| 筛选 Filter | [客户直通车 myKONE Mobile · 筛选触发项](https://www.figma.com/design/KtLWOchDRkeG5rEx7kCkLe/%E5%AE%A2%E6%88%B7%E7%9B%B4%E9%80%9A%E8%BD%A6myKONE-Mobile?node-id=1306-32232) | 触发项实例 `1306:32232`、主组件 `477:12232`、筛选行 `1306:32231` | 当前仅定义单一形态（选中值文案 + `caret-down-small`），无 variant 轴；读取于 2026-09-04；项目实现见 `src/components/FilterBar.tsx` |

Figma file keys：

- Design Token China：`vuD3onrb6PS5UtMrGdgbrA`
- China Design System for Mobile：`EwHKttY9aJIOS7TM3RqGoW`
- My Device View：`HKQhWrp0DNySYHyfHRNMZ8`
- 客户直通车 myKONE Mobile：`KtLWOchDRkeG5rEx7kCkLe`
- China Data Visualization：`f4nG73gc9qgxn2vwk0GElY`
- China Design System for web：`b5cc1y3jzLmOQkpa8vz5AX`

## Icon

### 当前结构摘要

- Icon 集合以 `16×16` symbol 为基础规格，实际展示尺寸及触控区域应以具体组件设计为准。
- 当前按箭头、基础、电梯、设备/工具、角色、建筑、操作、开发、自然等类别组织。
- 集合包含 outline / filled、方向、交互状态、Wi-Fi 信号强弱、语言等成组变体，以及 KONE / GiantKONE 品牌标识资源。
- Figma 历史资产中存在大小写、空格及 `filed` / `filded` 等拼写差异。检索和导出时必须使用 Figma 中的精确名称或节点 ID，不得按猜测替换为相似图标。

### 使用规则

- IMPORTANT：实现前先在 Icon Figma 节点中查找并选择语义、方向、outline/filled 和状态完全匹配的现有图标；不得凭记忆手绘、使用字符代替或创建占位图标。
- IMPORTANT：不得为已有图标引入第三方 icon package。设计系统组件优先复用包内 `src/icons.tsx` 中与 Figma 一致的 typed SVG 组件；业务图标优先复用消费项目中已确认来源的资产。缺失时从 Figma 获取原始 SVG，并转换为保持原始 viewBox 与几何的 `react-native-svg` 组件。
- 同一图标的 filled、方向、信号强弱、语言或其他状态应建模为明确 variant，不要复制成无关联实现。
- Figma 原始名称是资产追溯依据。若代码命名需要规范化，可使用稳定的 camelCase/PascalCase 名称，但必须维护到 Figma 原名或节点 ID 的显式映射，且不得改变图标语义。
- 图标颜色必须使用 Color 章节定义的语义 token；不得在组件内硬编码颜色。品牌标识若包含固定品牌色，应保持原始资产颜色，不得随主题改色。
- `16×16` 是图形基准，不等于交互热区。按钮、列表项等交互组件应按具体设计提供足够的可点击区域，且不得通过非等比缩放扭曲图标。
- 装饰性图标应从无障碍树中隐藏；承载操作或状态含义的图标必须由所在控件提供可读的 accessibility label，不得只依赖图形传达含义。
- React Native / Expo 中使用项目既有的 `react-native-svg` 组件模式；不要把仅适用于 Web 的 icon font 或 CSS mask 作为原生端唯一实现。
- 下载或新增资产前先检查包内 `src/icons.tsx` 和消费项目自己的资产目录，避免同一图标产生重复实现；图形内容和 viewBox 必须与 Figma 原始 SVG 一致。

### Figma 读取与实现流程

1. 使用 file key `vuD3onrb6PS5UtMrGdgbrA` 和节点 `2371:26` 检索图标集合。
2. 按语义确认精确图标、variant 和组件/节点 ID，并与设计稿截图核对。
3. 检查项目中是否已有相同资产；有则复用，无则从 Figma 获取原始 SVG。
4. 将颜色映射到语义 color token，并保持 Figma 定义的 viewBox、比例和视觉细节。
5. 验证默认及状态变体、Light/Dark mode、交互热区和无障碍文本。

## Typography

### 当前结构摘要

Typography 采用语义层级组织：

- `Footer`：10px（Regular / Medium / Semibold，16px 行高）；12px（Regular / Medium / Semibold / Underline，20px 行高）。
- `Body`：14px（Regular / Medium / Semibold / Underline / Strikethrough，22px 行高）；另有 14px Dot 样式，20px 行高。
- `Title`：16px/24px、18px/26px，含 Regular / Medium / Semibold / Underline；20px/28px、24px/32px、28px/36px、30px/44px、38px/56px，含 Regular / Medium / Semibold。
- `Headline`：24px/32px、28px/36px、36px/44px，均为 Semibold。
- `Display`：48px/56px、64px/72px，均为 Semibold。

以上格式为“字号/行高”。字体家族、字重映射、字间距、文本装饰和各端差异必须以 Figma 节点最新值为准。

### 使用规则

- IMPORTANT：为文本选择语义样式（Footer / Body / Title / Headline / Display），不要只按视觉接近程度填写 `fontSize`。
- IMPORTANT：字号、行高、字重和文本装饰必须作为一个完整 typography token 使用，不得随意拆配。
- 相同语义和层级的文本必须复用同一 token；不要在组件内复制字体数值。
- React Native / Expo 实现应通过集中式 TypeScript token 或 theme 对象映射到 `TextStyle`；不要使用仅适用于 Web 的 CSS 变量作为原生端唯一实现。
- 若设计稿使用本摘要未覆盖的新样式，先读取 Figma 节点并扩展 token，再实现组件。

## Color

### 当前结构摘要

颜色采用语义 token，并提供 Light mode 与 Dark mode 映射。当前主要语义族包括：

- `brand`：默认、hover、active、disabled、light 及 light 状态、focus。
- `success`：默认、hover、active、disabled、light、focus。
- `warning`：默认、hover、active、disabled、light、focus。
- `error`：默认、hover、active、disabled、light、focus。
- `grey`：页面、容器、次级容器、组件背景，以及 hover / active / disabled、stroke、border 等界面结构语义。
- `text`：primary、secondary、placeholder、disabled、white、brand、link。

语义 token 在不同模式下映射到不同 primitive 色阶；实现代码应依赖语义 token，而非直接依赖 primitive 色阶或十六进制值。

### 使用规则

- IMPORTANT：组件和页面不得直接硬编码十六进制、RGB/HSL 或平台颜色值；必须使用与 Figma 同名、同语义的 color token。
- IMPORTANT：不得用 Light mode 的固定颜色代替 Dark mode 映射。主题切换应由同一语义 token 解析到对应模式值。
- 状态颜色必须使用对应的 hover、active、disabled、light 或 focus token，不得通过透明度临时推导。
- 文本颜色必须从 `text` 语义族选择；背景、边框和组件状态必须从对应语义族选择。
- 只有在 Figma 中确认不存在合适语义 token 时，才可提出新增 token；新增前需向用户说明缺口。
- React Native / Expo 实现应使用集中式 TypeScript theme/token 对象，为 Light/Dark mode 分别提供映射，并由组件消费语义名称。

## Figma 读取与实现流程

涉及字体或颜色的设计实现时：

1. 使用上述 file key 和精确 node ID 获取 Figma 最新数据；优先读取 variables/design context，必要时读取 screenshot 辅助核对。
2. 确认设计稿使用的语义 typography 与 color token，而不是只提取渲染后的裸值。
3. 检查项目是否已有对应 token；优先复用，缺失时在集中式 token/theme 层补充。
4. 在组件中只引用语义 token。
5. 对照 Figma 同时验证 Light/Dark mode、交互状态、字号、行高、字重及文本装饰。

## 组件专题规范

本表之外的组件摘要、组件规则、可访问性、实现约束与「项目实现现状」都在 `docs/` 下，每个组件一个文件。**修改或使用某个组件前，先读对应文件**；这些文件不随本入口自动加载（见下方「后续规范补充约定」）。

| 组件 | 专题文件 |
| --- | --- |
| Filter / FilterBar 筛选 | `docs/filter-bar.md` |
| NavBar 导航栏 | `docs/nav-bar.md` |
| Page Template 页面模板 | `docs/page-template.md` |
| Steps 步骤条 | `docs/steps.md` |
| Button 按钮 | `docs/button.md` |
| Checkbox / CheckboxGroup 多选框（含 BottomSheet 宿主） | `docs/checkbox.md` |
| Picker 选择器 | `docs/picker.md` |
| Tag / CheckTag 标签 | `docs/tag.md` |
| Collapse / CollapseGroup 折叠面板 | `docs/collapse.md` |
| Dialog 弹窗 | `docs/dialog.md` |
| Divider 分割线 | `docs/divider.md` |
| ActionSheet 动作面板 | `docs/action-sheet.md` |
| DateTimePicker 时间选择器 | `docs/date-time-picker.md` |
| Cascader 级联选择器 | `docs/cascader.md` |
| Calendar 日历 | `docs/calendar.md` |
| Progress 进度条 | `docs/progress.md` |
| Fab 悬浮按钮 | `docs/fab.md` |
| SideBar 侧边栏 | `docs/side-bar.md` |
| Tabs 选项卡 | `docs/tabs.md` |
| Radio / RadioGroup / RadioButtonGroup 单选框 | `docs/radio.md` |
| LineChart 折线图（数据可视化） | `docs/line-chart.md` |

## 后续规范补充约定

- 用户后续提供的新规范，应先加入“规范来源注册表”，记录分类、链接、节点 ID 和可确认的版本信息。
- 本文件只保留规范优先级、规范来源注册表与专题索引。各组件规范放在本包 `docs/<组件>.md`，由 `package.json` 的 `files` 随包发布；在「组件专题规范」表中登记，并在注册表的「当前基线」里写明 `docs/` 路径。
- 不要在本文件里用 `#[[file:...]]` 引用 `docs/`：Kiro 对一份 steering 文档内的引用内容总共只内联 50,000 个字符，超出的部分会被截断并在 Steering 面板报 1 个问题。入口文件必须保持在这个额度以内。
- 摘要只用于快速理解，不能替代权威来源；不要静态复制整套易变 token 值。
