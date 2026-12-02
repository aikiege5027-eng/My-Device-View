## Divider

### 当前结构摘要

- 权威组件集为 `26625:6299`，variant 轴为 `dashed=false|true`、`layout=horizontal|vertical`、`align=none|left|center|right`、`content=false|true`，当前共 10 个已发布组合。
- `content=false` 时 `align` 固定为 `none`，即纯线条形态；`align=left|center|right` 只在 `layout=horizontal` 且 `content=true` 时存在。Figma 当前没有 `layout=vertical, content=true` 变体。
- 所有变体线宽均为 `0.5`，线色为 `Color/grey/component-stroke`（`#DFE1E8`）。虚线样式为 `stroke-dasharray="2 2"`，即 `2` 实线段配 `2` 间隙。
- 带文字变体容器高度为 `20`，线段与文字的 auto layout 间距为 `8`，容器裁切溢出内容。文字使用 `Foot 12/Regular` 与 `text/text-color-placeholder`（`#8F9195`），居中对齐。
- `align=left` 为「短线段 `16` + 文字 + 自适应线段」，`align=right` 为其镜像，`align=center` 两侧均为自适应线段。短线段长度固定 `16`，不随容器宽度变化。
- 组件本体不定义线长：水平变体撑满调用方宽度；垂直变体线长由所在行决定，用例 `24387:6040` 在 `Body 14/22` 文字行内使用线长 `14`。
- Figma 中的 `375` 是带文字变体的展示宽度，不是固定组件宽度。

### 组件规则

- IMPORTANT：项目中的分割线必须复用统一 Divider 组件，不得继续在页面里用 `borderBottomWidth` 或裸 `View` 手写线条。已有页面级实现（如 `App.tsx`、`ProjectDetailsView.tsx` 中的局部 divider 样式）属于迁移前存量，新增代码不得沿用。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24385:5233` 读取最新定义；本摘要不能替代 Figma 中的线宽、dash 参数、间距和颜色 token。
- 线宽必须使用 `componentTokens.divider.strokeWidth`（`0.5`），不得退化为 `StyleSheet.hairlineWidth`——后者在不同像素密度下解析结果不等于 `0.5`。
- 虚线必须使用 `dashLength` / `dashGap`（均为 `2`）。不得用 React Native 的 `borderStyle: 'dashed'` 代替，该属性无法控制 dash 长度，且在 `0.5` 线宽下各端表现不一致。
- 线色只使用 `border.componentStroke`，文字只使用 `text.placeholder`；不得为「更淡一点」自行叠加透明度。
- 带文字分割线的文字必须使用 `footer12Regular`。文字过长时由容器裁切，不得压缩字号或改变 `16` 短线段长度来容纳文案。
- 垂直分割线的线长属于所在行的布局决定，通过 `length` 传入并由父级 `alignItems: 'center'` 居中；不要用整行高度替代设计给出的线长。
- Figma 未定义分割线的按压态、hover 态、Dark mode 映射，以及垂直带文字形态。需要这些能力时先提出设计缺口，不得在组件内补值。

### 可访问性与交互

- 纯线条分割线是装饰元素，必须从无障碍树中隐藏，不得让辅助技术逐条朗读线条。
- 带文字分割线承载分组语义，文字必须保持可读；`accessibilityLabel` 仅用于文案本身不足以说明分组时的补充。
- React Native 没有 `separator` 语义角色。若某处分割线承担了结构含义，应由所在容器（如带可访问名称的分组 View）表达，不能只依赖线条视觉。
- 分割线不是可交互元素，不得挂载 `onPress`；需要可点击的行分隔请使用列表项组件自身的边框。

### React Native / Expo 实现约束

- 实线使用 `0.5` 高（或宽）的 `View` 加 `border.componentStroke` 背景色；虚线使用 `react-native-svg` 的 `Line` 加 `strokeDasharray`，保持 `0.5` 描边。
- 水平虚线的 `Svg` 不设置 `viewBox`，用户单位即 pt，`x2="100%"` 由已布局的画布宽度解析，dash 长度不会被缩放。设置 `viewBox` 会让 dash 随宽度拉伸，属于错误实现。
- 带文字行的两侧线段对应 Figma `flex-[1_0_0]`：`flexGrow: 1`、`flexShrink: 0`、`flexBasis: 0`，配合容器 `overflow: 'hidden'` 复现 Figma 的裁切行为。
- 组件 API 围绕 Figma variant 轴建模（`layout`、`dashed`、`align`、`children`），不暴露可任意覆盖线宽、颜色的底层样式参数。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24385:5233` 获取规范页；组件集定义读取 `26625:6299`，用例排版读取 `24387:5960`。
2. 确认所需 variant 组合（`layout`、`dashed`、`align`、`content`），并核对该组合在 Figma 中确实存在。
3. 从变体导出的 SVG 读取线宽与 dash 参数，从 variables 读取线色、文字色和字体 token，映射到包内 `componentTokens.divider` 与语义 color / typography token。
4. 复用 `Divider`；确认无法覆盖时先扩展组件与本摘要，不在业务页面另写一份线条实现。
5. 对照 Figma 验证线宽、dash 节奏、`16` 短线段、`8` 间距、`20` 行高与文字颜色，并确认装饰性线条已从无障碍树隐藏。

### 项目实现现状

- 包内实现为 `src/components/Divider.tsx`，覆盖上述 10 个 Figma 组合；`components/Divider.tsx` 是迁移期兼容导出。
- 存量页面仍有手写分割线样式（`App.tsx`、`ProjectDetailsView.tsx` 等），尚未统一替换为 `Divider`。改动这些区域时应顺带迁移，不要复制既有写法。
