## Tabs 选项卡

### 当前结构摘要

- 权威入口为规范页 `24386:5243`，主组件集为 `Tabs 选项卡` `27382:26465`（272 个变体），行组件集为 `item/normal-line` `27248:19705`、`item/normal-noline` `27248:20142`、`item/normal-line&icon` `27265:20059`、`item/normal-noline&icon` `27289:20424`、`item/tag` `27291:20452`、`item/tag-icon` `27291:20638`、`item/card` `27324:20959`、`item/card-icon` `27375:22749`。
- 主组件集的轴：`theme`（`normal` / `tag` / `card`）× `size`（`small` / `large`）× `item`（2–6）× `icon`（`on` / `off`）× `bottomline`（`on` / `off`，仅 `normal`）× `isometric`（`true` / `false`；`item=6` 只有 `true`）。
- 规范页类型：均分选项卡（`isometric=false`，每项 `flex:1`）、等距选项卡（`isometric=true`，每项按内容宽 + 左右 `16` 内边距左对齐）、带图标、带徽标、带内容区。状态：Selected / Default / Disable。
- 行高统一 `48`。`normal` / `tag` 为 `bg-color-container` 底 + 底部 `0.5` 的 `component-stroke` 描边；`card` 为 `bg-color-component` 底、无描边。
- 文案：`small` 为 `Body 14`（22 行高），`large` 为 `H7 16`（24 行高）。未选中 Regular + `text-color-primary`，选中 Semibold + `brand-color`，禁用 Regular（`tag` 选中禁用为 Semibold）+ `text-color-disabled`。图标 `small` 18、`large` 20，与文案间距 `2`，颜色同文案。
- `bottomline=on`：选中项底部居中 `16×3`、全圆角的 `brand-color` track；`bottomline` 指这条 track，不是底部描边。
- `tag`：外层左右 `4`、上下 `8`，内层胶囊高 `32`、左右 `16`、全圆角；未选中 `bg-color-component`，选中 `brand-color-light`。
- `card`：选中项为 `bg-color-container` 白卡，顶部圆角 `9`（贴左 / 右边缘的一侧不圆），底部两侧各一个 `9×9` 反向圆角 `union`，假定下方紧贴白色内容区。
- 徽标：红点 `8`（`error-color`）；数字徽标高 `16`、左右 `4`、最小宽 `16`、`Foot 10/Semibold` 白字。都挂在文案尾端的 0 尺寸锚点上，`left -4`，`top` 相对文案中线 `normal -15`、`tag -20`，`large` 再上移 `1`；数字徽标的锚点占 `20` 宽。

### 组件规则

- IMPORTANT：项目中的横向选项卡必须复用 `Tabs`，不得在页面里用 `Pressable` + `Text` 自己拼选中色、track、胶囊或白卡。
- 选中值由调用方受控（`value` / `onChange`），下方内容区由调用方渲染；每项提供稳定 `id` 与 `value`。
- `icon` 是整组变体：同一组应全部带图标或全部不带，部分带图标时 `__DEV__` 告警。图标通过 `renderIcon({ color, size, selected, disabled })` 提供，颜色跟随三态前景色。
- 禁用项不触发 `onChange`。选中 + 禁用只在 `tag` 稿中出现，其余主题按同一规则（禁用色 + 选中字重、无 track）收敛。
- 颜色、排版与尺寸只从 `colorThemes`、`typographyTokens`、`componentTokens.tabs` 读取。

### 可访问性与交互

- 容器为 `tablist`，每项为 `tab`，暴露 `selected` / `disabled`。track、反向圆角与徽标从无障碍树隐藏；数字徽标的含义需调用方写进 `accessibilityLabel`。
- `48` 行高已满足最小触控尺寸。

### React Native / Expo 实现约束

- 实现为 `src/components/Tabs.tsx`。`isometric=true` 用横向 `ScrollView`，项多于宽度时可横向滚动（稿中为 `overflow-clip`，滚动是实现补充）。均分时文案单行省略。
- 反向圆角用 `react-native-svg` 按 Figma `union` 路径绘制，作为选中项的绝对定位子元素，容器 `overflow: hidden` 裁掉贴边一侧。
- 仅实现 Light 主题；Figma 规范页未提供 Dark 变体。

### 与 Figma 稿的差异 / 未定义

- 未定义：按压 / hover 态、切换动效（track 滑动）、带内容区示例里的内容样式、大尺寸 `normal` / `card` 徽标的精确偏移（按 `tag` 的 large 规律上移 1）。
- 选中项再次点击不触发 `onChange`。

### 项目实现现状

- `theme` × `size` × `icon` × `bottomline` × `isometric`、Selected / Default / Disable、红点与数字徽标均已实现，读取于 2026-12-04。
- 消费：设备详情 V2 的「实时数据 / 设备统计」卡片（`components/DeviceDataTabsCard.tsx`，`normal`、`large`、`isometric`）。
