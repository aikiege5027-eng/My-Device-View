## Filter / FilterBar

### 当前结构摘要

- 权威入口为触发项实例 `1306:32232`，其主组件为 `477:12232`（Figma 图层名 `Frame 1000015406`），所在筛选行为 `1306:32231`。
- 主组件没有任何 variant 或组件属性轴，只有一种形态：横向 auto layout、`itemSpacing=2`、宽高均 hug、无内边距、无背景与边框。
- 触发项内容为「当前筛选结果文案 + `caret-down-small`」。文案使用 `Foot 12/Regular`（PingFang SC 12/20 Regular）与 `text/text-color-primary`；`caret-down-small` 基准 `16×16`，其 `Union` 矢量同样绑定 `text/text-color-primary`。
- 筛选行 `1306:32231` 为横向 auto layout，`itemSpacing=24`、`items-start`，在 `375` 画布中基准宽 `344`、高 `20`。当前放置 4 个同一主组件的实例，其中 2 个隐藏，因此一行最多 4 个筛选入口。
- 设计稿在该行上标注 Note：「展示筛选后的内容，固定长度，超出省略」。当前节点未给出具体固定宽度数值。
- 该节点只定义触发项与触发行本体，未定义展开态样式、按压态、禁用态、caret 旋转、下拉/弹层面板、清空入口或已选数量角标。

### 组件规则

- IMPORTANT：项目中的筛选入口必须复用统一 FilterBar / FilterTrigger，不得在列表页、详情页各自用 `Text` + 图标拼出筛选行。
- IMPORTANT：实现前使用 file key `KtLWOchDRkeG5rEx7kCkLe` 和节点 `1306:32232` 读取最新定义；本摘要不能替代 Figma 中的排版、间距、图标和 token。
- FilterBar 只负责渲染触发行。展开面板、选中值来源、级联和提交由调用方负责，选中结果通过 `items[].label` 回流；组件不得自行保存业务筛选状态。
- `items` 必须提供稳定 `id`，不得使用数组索引或显示文案兼作标识；一行超过 4 个入口时应先回到设计确认，实现层在 `__DEV__` 下告警。
- 触发文案必须成套使用 `footer12Regular` + `text.primary`，caret 必须复用包内 `src/icons.tsx` 的 `CaretDownSmallIcon` 并通过 `currentColor` 继承同一 token；不得硬编码 `#141414`，也不得改用 `chevron-down` 等语义不同的图标。
- 「固定长度，超出省略」通过单行 `tail` 省略实现：默认让文案在行内可用宽度内收缩，caret 不参与收缩；目标设计给出明确固定宽度时通过 `maxLabelWidth` 传入。不得换行、缩小字号或让 caret 被挤出可视区域。
- 未在 Figma 定义的展开态样式、caret 旋转、按压态、禁用态和清空入口不得自行补值，需要时先读取对应设计或补充设计系统定义。

### 可访问性与交互

- 每个触发项必须暴露为按钮并具有可读名称，默认取当前筛选值文案；语义不清时由调用方提供明确 accessibility label 与 hint。
- 面板打开时通过 `expanded` 可访问状态表达展开与收起，不得只依赖视觉。
- caret 属于装饰元素，必须从无障碍树中隐藏，避免与按钮名称重复朗读。
- `20` 是视觉行高而非触控热区；触控范围必须扩展到平台最小尺寸，且不得改变视觉高度或 `24` 的行内间距。
- 文案被省略时，完整值应可通过可访问名称获取，不能让辅助技术只读到截断后的片段。

### React Native / Expo 实现约束

- 使用单一 `Pressable` 渲染触发项，`FilterBar` 只做稳定 `items` 数组映射；不要为不同页面复制触发行 JSX。
- 尺寸、间距、图标尺寸和最小触控尺寸从 `componentTokens.filterBar` 读取，颜色与排版只引用语义 token。
- 触发项使用 `flexShrink: 1` + `minWidth: 0` 参与行内收缩，caret 保持不收缩；不得按 `344` 写死行宽或用绝对坐标定位触发项。
- caret 继续使用项目 `react-native-svg` 资产模式，通过 `color` 传入 token 值。
- 触发项展开的面板统一复用 `src/components/BottomSheet.tsx` 宿主（遮罩淡入、面板从底部滑入、安全区、系统返回），业务页面不得各自实现遮罩与动效，也不得直接用 `Modal` 的 `animationType="slide"` 把遮罩一起从底部抬起。动效时长与曲线目前 Figma 未定义，属于待补齐的设计缺口。

### Figma 读取与实现流程

1. 使用 file key `KtLWOchDRkeG5rEx7kCkLe` 和节点 `1306:32232` 获取触发项最新结构、变量与截图；必要时继续读取主组件 `477:12232` 与筛选行 `1306:32231`。
2. 确认本次筛选行的入口数量（1–4）、每个入口的稳定 id、当前值文案，以及展开后由哪个组件承载（Picker、Dialog 或业务面板）。
3. 将排版、颜色和 caret 映射到项目已有 token 与包内 `CaretDownSmallIcon`；缺失定义时先回到 Figma 核实。
4. 由调用方受控选中值并回填 `items[].label`，为每个入口提供明确的 `onPress` 与可访问名称。
5. 对照 Figma 验证 `20` 行高、`24` 入口间距、`2` 文案与 caret 间距、`16` caret 尺寸、长文案省略、触控热区及无障碍状态。
