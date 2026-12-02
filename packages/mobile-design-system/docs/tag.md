## Tag / CheckTag

### 当前结构摘要

- Tag 主组件集为 `26737:7637`，CheckTag 组件集为 `26766:16970`；权威入口为节点 `24386:5275`。
- Tag 支持 `dark`、`light`、`outline`、`lightOutline` 视觉 variant，`default`、`primary`、`warning`、`danger`、`success` theme，`extraLarge`、`large`、`medium`、`small` size，以及 `square`、`round`、`mark` shape。
- Tag 可配置 prefix icon、closable 和 disabled。CheckTag 支持相同的 variant、size、shape 和 prefix icon，并增加 checked、disabled；CheckTag 没有 theme 轴，选中状态固定使用品牌语义。
- Tag 四档基准高度分别为 `40/28/24/20`；CheckTag 四档基准高度为 `40/32/24/20`，其中 CheckTag large 的 `32` 不得误用普通 Tag large 的 `28`。
- extraLarge Tag 代表实例使用水平/垂直内边距 `16/9`、内容内间距 `4`、关闭图标前间距 `12`、`16` 图标及 `6` 圆角；medium Tag 代表实例使用水平/垂直内边距 `8/2`、关闭图标前间距 `8`、`14` 关闭图标及 `4` 圆角。
- extraLarge / large 使用 `Body 14/22 Regular`，medium 使用 `Footer 12/20 Regular`，small 使用 `Footer 10/16 Regular`。
- `mark` 仅右上和右下使用圆形语义半径，左侧保持直角；`round` 四角均使用圆形语义半径，`square` 使用对应尺寸的普通圆角。
- primary、warning、danger、success 必须分别使用 brand、warning、error、success 的 default、disabled 和 light token。default 主题使用 grey 背景/边框与 text token；不得将组件 `dark` variant 误解为应用 Dark mode。

### 组件规则

- IMPORTANT：项目中的标签必须复用统一 Tag 或 CheckTag，不得为状态、筛选、分类等业务各自复制标签结构和颜色矩阵。
- IMPORTANT：实现前使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5275` 读取最新定义；本摘要不能替代 Figma 中的四类 variant、theme、尺寸、形状和状态组合。
- Tag 是只读内容容器，不能因具有颜色或圆角就整体暴露为按钮。只有 `closable=true` 时渲染独立关闭按钮，并同时要求 `onClose` 与明确的 close accessibility label。
- CheckTag 是受控可选控件，使用 `checked`、`disabled` 和 `onChange`；不得用多个互相冲突的 Tag boolean 拼装 CheckTag，也不得开放 Figma 未定义的 theme 轴。
- Tag API 必须将 variant、theme、size、shape、prefix icon、closable、disabled 建模为明确属性；closable 的判别联合应阻止缺少关闭回调或标签的配置。
- 四档高度和 typography token 必须成套使用。普通 Tag 与 CheckTag 的 large 高度不同，不得通过缩放或临时 padding 覆盖互相复用。
- `mark` 左侧必须保持直角，不能把 round 或 circle 样式应用到四个角；`square` 和 `round` 也不得通过图片裁切模拟。
- prefix icon 必须来自 Icon 规范并由调用方传入项目资产；组件只负责 Figma 定义的尺寸槽和间距，不得创建占位图标或引入第三方 icon package。
- 关闭图标必须复用项目 Icon 资产并通过 current color 映射当前 theme/state；不得使用字符 `×`、固定灰色副本或手绘替代。
- dark、light、outline、lightOutline 的背景、边框与文字颜色必须逐一映射语义 token。Disabled 必须使用对应 disabled token，不能通过整体 opacity 派生。

### 可访问性与交互

- 只读 Tag 保持文本阅读语义，不得错误暴露为 button。prefix icon 及纯装饰图形应从无障碍树中隐藏。
- closable Tag 的关闭入口必须是独立按钮，具有明确动作名称、disabled state 和足够触控热区；关闭按钮禁用时不得调用回调。
- CheckTag 必须暴露可操作角色和 checked、disabled 状态；选中状态需同时通过可访问状态与视觉样式表达，不能只依赖颜色。
- 紧凑视觉高度不等于触控热区。small、medium Tag 的关闭按钮和 CheckTag 必须在不改变视觉尺寸、间距及相邻组件布局的前提下扩展触控范围。

### React Native / Expo 实现约束

- Tag 使用 View 渲染只读容器，关闭入口单独使用 Pressable；CheckTag 使用单一 Pressable 渲染受控选择行为。不要为每种 variant/theme 复制 JSX。
- 尺寸、padding、图标槽、内容间距、边框和 shape 均从集中式 component token 读取；颜色和 typography 只引用语义 token。
- prefix icon 接收 ReactNode，但必须放入设计尺寸槽并隐藏装饰性可访问内容；关闭图标继续使用项目 `react-native-svg` 资产模式。
- 长文案和动态字体不得通过缩小字号或整体缩放处理；若截断、换行或 Tag Group 布局未在目标设计中定义，应先向用户确认。
- CheckTag 的 pressed 不得通过 opacity 或临时混色派生未定义状态；若业务需要 press/focus 状态，应先读取 Figma 对应定义。

### 项目实现现状

- 统一实现为 `src/components/Tag.tsx`，导出 `Tag` 与 `CheckTag`；尺寸来自 `componentTokens.tag` / `componentTokens.checkTag`，关闭图标复用 `src/icons.tsx` 的 `CloseMIcon`。
- `CheckTag` 的 `variant=light, checked=true` 按组件本体定义**不带描边**（节点 `26841:11318`）。若目标页面的实例在选中态额外加了品牌描边，应由调用方按选中态切换 `variant`（`lightOutline` / `light`）复现该实例覆盖，而不是改动组件的配色矩阵。
- `uncheckedBorder` 来自页面组合需要，Figma 未定义对应轴；扩展前请先回到 Figma 核实。
- `Tag` 的 `label` 是单段字符串，排版整套绑定在 `size` 上。需要「同一标签内两种字重」或「非 Tag 色板的前景色」时，Tag / CheckTag 无法表达，应先回到 Figma 补对应轴，或在页面侧按 Tag 的几何 token 实现并显式登记偏离。
- 已登记的前景色偏离：消费项目 `components/FaultMessageFilterView.tsx` 的故障代码胶囊与「更多」入口，几何与底色取 `size=large` + `theme=default` + `variant=light`，但文案与图标用 `text-color-secondary`。`theme=default` 只定义了常态 `text-color-primary` 与 disabled `text-color-disabled` 两档，拿不到中间档，因此在页面侧按几何 token 实现。待 Figma 为 Tag 补充前景色轴后回收。

### Figma 读取与实现流程

1. 使用 file key `EwHKttY9aJIOS7TM3RqGoW` 和节点 `24386:5275` 获取 Tag 与 CheckTag 最新组件结构、变量和截图。
2. 对 Tag 确认 variant、theme、size、shape、prefix icon、closable、disabled；对 CheckTag 确认 variant、size、shape、prefix icon、checked、disabled。
3. 将四档高度、padding、图标尺寸、间距、圆角、排版和完整颜色矩阵映射到集中式 token。
4. 确认 prefix/close 图标来自 Icon 资产，并为关闭和选择交互提供正确角色、名称、状态与触控范围。
5. 对照 Figma 验证 Tag `40/28/24/20`、CheckTag `40/32/24/20`、mark 右侧圆角、所有颜色组合及 checked/disabled 状态。
