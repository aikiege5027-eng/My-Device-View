## Radio 单选框

### 当前结构摘要

- 权威来源是 **China Design System for web**（file key `b5cc1y3jzLmOQkpa8vz5AX`）的规范页 `Radio 单选框` `43606:304677`。移动端设计系统文件里没有 Radio，按用户指定沿用 Web 稿。
- 规范页包含三类组件：
  - `item/unit/radio`（`43606:305577`）：`16×16` 圆圈，描边 `1`。未选 `component-border` 圈 + 白底；悬停圈改 `brand-color`；选中 `brand-color` 圈 + 半径 `4` 的品牌色内点；未选禁用 `bg-color-component` 底 + `component-border` 圈；选中禁用再加 `text-color-placeholder` 内点。
  - `Radio 单选`（`43606:305593`）：圆圈 + `8` 间距 + `Body 14/Regular` 文案；禁用文案为 `text-color-disabled`。`Radio-Group 单选组`（`43606:305609`）：横向，间距 `16`，2–8 项。
  - `radioButton-Group 单选按钮组`（`43606:304883`，单项 `.master/radioGroup` `43606:304792`）：`variants`（`outline` 描边 / `default-filled` 默认填充 / `primary-filled` 品牌填充）× `size`（small / medium / large）× 2–8 项。单项状态：normal / hover / select × disabled。
- 尺寸：small `Foot 12/Regular`（20 行高），medium `Body 14/Regular`（22），large `H7 16/Regular`（24）。单项左右内边距 `8 / 16 / 24`；填充型上下 `0 / 3 / 6`，描边型上下 `2 / 5 / 8`（描边在内侧）。组高 `24 / 32 / 40`。
- 填充型：外框 `component-stroke` 底、内边距 `2`、项间距 `4`、圆角 `4`；单项圆角 `2`。未选单项与外框同色、文字 `text-color-secondary`，悬停文字 `text-color-primary`；默认填充选中为 `bg-color-container` 白底 + `text-color-primary`；品牌填充选中为 `brand-color` 底 + 白字，选中禁用 `brand-color-disabled` 底 + `text-color-disabled`；禁用文字 `text-color-disabled`。
- 描边型：项与项相连无间距，白底。选中项四边 `brand-color` 描边 + 品牌色字；其余项上下描边 `component-border`，选中项左侧的项只画左边、右侧的项只画右边，相邻两项之间只有一条竖线；首尾项外侧圆角 `3`。悬停文字 `brand-color`；选中禁用描边与文字为 `brand-color-disabled`。

### 组件规则

- IMPORTANT：项目中的互斥单选（含分段式时间维度、视图切换按钮组）必须复用 `Radio` / `RadioGroup` / `RadioButtonGroup`，不得用 `Pressable` + `Text` 自己拼。
- 选中值由调用方受控（`value` / `onChange`），每项提供稳定 `id` 与 `value`；已选项再次点击不触发 `onChange`，禁用项不可点击。
- 颜色、排版、尺寸只从 `colorThemes`、`typographyTokens`、`componentTokens.radio` 读取。Web 稿的 `radius-small`（2）、`radius-default`（4）与本包 `radiusTokens` 不同，登记在 `componentTokens.radio.button` 中，不要改用 `radiusTokens`。
- 描边型首个选中项右侧那一项在稿中用了裸色 `#DCDCDC`，实现统一为 `component-border`。

### 可访问性与交互

- 容器为 `radiogroup`，每项为 `radio`，暴露 `checked` / `disabled`；圆圈从无障碍树隐藏。
- 悬停态只在 Web（RN Web `Pressable` 的 `hovered`）生效，原生端无悬停。
- 小尺寸按钮组高 `24`，低于原生最小触控尺寸；放在需要频繁点击的位置时由调用方加外边距或评估改用 medium。

### React Native / Expo 实现约束

- 实现为 `src/components/Radio.tsx`，导出 `Radio`、`RadioGroup`、`RadioButtonGroup`。圆圈用 `react-native-svg` 按稿中几何绘制。
- `RadioButtonGroup` 默认撑满父容器宽度。稿中各项 `flex:1` 等分且文案等长；实现为按内容宽度再平分剩余空间（`flexBasis: auto` + `flexGrow: 1`），文案等长时与稿一致，长短不一时长文案不会先被截断。仍放不下时单行省略。需要固定宽度时由调用方通过 `style` 设置。
- 仅实现 Light 主题。

### 项目实现现状

- 三类组件的全部 variant、尺寸与状态均已实现。
- 消费：设备详情 V1 / V2「设备统计」卡片的时间维度（`components/DeviceStatisticsCard.tsx`，`defaultFilled`、`small`，对应 Figma 实例 `43622:307383`）。
