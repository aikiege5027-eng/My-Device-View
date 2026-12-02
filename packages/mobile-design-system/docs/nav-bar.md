## NavBar
### 当前结构摘要
- 权威入口为 `NavBar 导航栏 - H5`（`27445:26679`），画布宽 `375`。`size=default` 高 `48`，`size=large` 高 `104`；底色为 `bg-color-container`（白）。
- 图标均为 `16` 画布的实例，按 `24×24` 渲染：`chevron-left`（返回）、`house`（首页）、`more-2`（更多）、`close-M`（关闭），颜色 `text-color-primary`。搜索框内的 `search` 为 `20×20`，颜色 `text-color-placeholder`。
- `type=middle`：标题居中，`Title/Large`（18/26 Semibold）。返回箭头距左 `12`；右侧首页 + 更多图标组距右 `12`，图标间距 `12`。`close=true` 时关闭图标紧随返回箭头（起点 `48`），右侧只有「更多」。
- `type=left`：标题左对齐，有返回箭头时起点 `44`，无返回箭头时起点 `20`。
- `size=large`（只有 `type=left` + `leftArrow` + `homeIcon`）：第一行是返回箭头 + `H7 16/Regular` 的返回文案（起点 `44`），右侧首页 + 更多；第二行是 `H3 28/Semibold`（28/36）的页面大标题，起点 `20`，距顶 `52`，距底 `16`。
- `search=true`：用 `32` 高、全圆角、`bg-color-component` 底的搜索框替代标题，左右内边距 `12`，图标与文字间距 `4`，文字 `Body 14/Regular` + `text-color-placeholder`。无返回箭头时搜索框起点 `12`，有返回箭头时起点 `44`，均止于 `260`。
- `title=false` 的变体只剩图标，没有标题。
### 组件规则
- IMPORTANT：页面顶部的标题栏必须复用 `NavBar`，不得在业务页面中用 `Text` + 返回图标自行拼出标题栏，也不得再复制 `navbar` / `navTitle` / `backButton` 样式。
- 变体由 props 是否提供决定：提供 `onBack` 显示返回箭头，`onClose` 显示关闭，`onHome` / `onMore` 显示右侧图标，`search` 显示搜索框；`align` 对应 `type`，`size` 对应 `size`。
- 状态栏、安全区与页面背景由页面负责，`NavBar` 只渲染 `48`（`size=large` 为 `104`）高的导航栏本体。`PageTemplate` 内部已使用 `NavBar`。
- `NavBar` 默认带白底。页面自己在导航栏下铺了渐变 / 品牌色背景（如设备视界首页的英雄区）时传 `transparent`。
- 页面标题的 `Text` 通过 `titleRef` 取得，用于页面切换后的读屏焦点；不得为此另包一层标题。
- 尺寸、间距、图标尺寸从 `componentTokens.navBar` 读取，大标题排版来自 `typographyTokens.title28Semibold`，颜色只引用语义 token。
### 可访问性与交互
- 返回、关闭、首页、更多均暴露为按钮，并有可读名称。返回箭头的名称必须说明去向（如「返回设备视界首页」），由调用方通过 `backAccessibilityLabel` 提供。
- 返回按钮的触控区为 `48×48`，图标位于其中央（距左 `12`）；其余 `24×24` 图标通过 `hitSlop` 补到 `48` 高，横向只各补 `6`，避免相邻图标的触控区互相覆盖。
- 图标属于装饰元素，必须从无障碍树中隐藏，避免与按钮名称重复朗读。标题带 `header` 角色。
- 居中标题两侧按左右较宽的一侧对称留白，长标题单行 `tail` 省略，不得压住图标。
### React Native / Expo 实现约束
- 图标沿用包内 `src/icons.tsx` 的 `react-native-svg` 内联资产模式（`ChevronLeftIcon`、`HouseIcon`、`MoreIcon`、`NavBarCloseIcon`、`SearchIcon`），通过 `color` 传入 token 值。
- 右侧图标组使用 `marginLeft: 'auto'` 靠右，居中标题用绝对定位的容器，不按 `375` 写死坐标。
### Figma 读取与实现流程
- 实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `27445:26679` 读取最新定义；本摘要不能替代 Figma 中的排版、间距、图标和 token。
- 未在 Figma 定义的按压态不得自行扩展：目前返回按钮按压态沿用 `PageTemplate` 的 `background.component` 底色，其余图标降低透明度，属于待设计补齐的缺口。
### 项目实现现状
- `src/components/NavBar.tsx` 已实现全部 12 个变体。
- 消费项目的以下页面已改用 `NavBar`：工单明细、设备详情、设备视界首页、项目详情、更多操作、帮助中心、本地文件、故障消息过滤设置，以及通过 `PageTemplate` 的 AI 故障分析、导出报告设置。
- 工单明细（来自 China-KFM）原为 `40` 高、`17/22` 标题，现统一为 `48` 高、`18/26` 标题；设备视界首页原为 `46` 高，现为 `48`，英雄区背景高度随之按 `48` 计算。
