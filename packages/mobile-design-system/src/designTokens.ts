import type { TextStyle } from 'react-native';

export const colorThemes = {
  light: {
    brand: {
      default: '#1450F5',
      hover: '#4373F7',
      active: '#1444C8',
      disabled: '#A1B9FB',
      light: '#F3F6FE',
    },
    background: {
      page: '#F5F7FA',
      container: '#FFFFFF',
      secondaryContainer: '#F5F7FA',
      component: '#F2F4F7',
      /**
       * Figma `Color/grey/bg-color-component-active`。`theme=default` 按钮的按压底色。
       * 与 `text.placeholder` 取值相同但语义不同。
       */
      componentActive: '#8F9195',
      transparent: 'transparent',
    },
    overlay: {
      modal: 'rgba(0, 0, 0, 0.60)',
    },
    border: {
      componentStroke: '#DFE1E8',
      componentBorder: '#C8CAD0',
    },
    dataTile: {
      realtimeIconBackground: '#E7EDFE',
      sensorIconBackground: '#E3E3FF',
    },
    home: {
      heroPink: '#FEF3F3',
      heroGreen: '#E8FBF1',
      pageBackground: '#F2F4F7',
      organizationText: '#3D464C',
      strongText: '#11161A',
      contractHeaderBackground: '#D0DCFD',
      protocolBackground: '#F1F1FF',
      protocolBorder: '#DDDDFE',
      /** My Device View `Light/Gray/Gray-9`。项目卡片展开列表里未启用的 24/7 标记与云图标。 */
      deviceInactiveIndicator: '#C6CACC',
      /** My Device View `Light/Gray/Gray-8`。设备卡片「异常持续」天数的底块。 */
      deviceAbnormalDaysBackground: '#AAAFB3',
      /** My Device View `Light/Gray/Gray-12`。设备卡片「异常持续」天数的数字。 */
      deviceAbnormalDaysText: '#F8F8F8',
      /** My Device View `设备筛选结果`（`12709:13300`）的页面底色，取自设计稿渲染值。 */
      filterResultsBackground: '#F8F8F8',
      /** My Device View `Light/Gray/Gray-3`。筛选结果卡片里的项目名称。 */
      deviceResultProjectText: '#262E33',
    },
    deviceEvents: {
      /**
       * My Device View `Light/Gray/Gray-5`。设备事件页签中时间范围未选中项的文案色。
       * 该文件使用自有 `Light/Gray` 色阶，与 China Design System 的 `text` 语义族不同源，
       * 因此无法直接复用 `text.secondary`（`#676A72`）。
       */
      rangeInactiveText: '#566066',
      /**
       * My Device View `Light/Gray/Gray-4`。设备事件分类卡片未选中项的文案色。
       * 与 `home.organizationText` 取值相同但语义不同，待两处设计稿统一后再合并。
       */
      categoryInactiveText: '#3D464C',
      /**
       * My Device View `color/grey/50`。故障代码统计条底色，
       * 搭配 `background.component`（`color/grey/200`）作 1px 描边。
       * 与 `projectDetails.scoreCardBackground` 取值相同但语义不同。
       */
      statBoxBackground: '#FAFBFC',
    },
    actionSheet: {
      /**
       * ActionSheet 宫格 media 槽的描边。Figma `item/4 columns` 与 `item/≤3 columns`
       * 的 image 槽使用裸值 `rgba(20, 20, 20, 0.06)`，未绑定任何颜色变量，
       * 因此在此登记为组件专属颜色而非语义 token。
       */
      gridMediaBorder: 'rgba(20, 20, 20, 0.06)',
    },
    table: {
      border: '#DFE1E8',
      headerBackground: '#F2F4F7',
      alternateRowBackground: '#F5F7FA',
    },
    error: {
      default: '#F51414',
      disabled: '#FBA1A1',
      light: '#FEF3F3',
    },
    success: {
      default: '#1ED273',
      strong: '#1FBA68',
      disabled: '#8CEEBA',
      light: '#DBFBEA',
    },
    warning: {
      default: '#F98600',
      accent: '#FDAA31',
      disabled: '#FFD18D',
      light: '#FFF1DB',
    },
    projectDetails: {
      statusHealthyBackground: 'rgba(31, 191, 107, 0.10)',
      statusAttentionBackground: 'rgba(253, 170, 49, 0.10)',
      statusRiskBackground: 'rgba(244, 85, 85, 0.10)',
      statusUnratedBackground: '#EAECF1',
      statusAttentionTagStart: '#FFC775',
      statusAttentionTagEnd: '#FDA92E',
      statusRiskTagStart: '#FF8484',
      statusRiskTagEnd: '#F45555',
      dailyReportBackground: '#E7EDFE',
      weeklyReportBackground: '#E3E3FF',
      monthlyReportBackground: '#F3EEE6',
      scoreCardBackground: '#FAFBFC',
    },
    text: {
      primary: '#141414',
      secondary: '#676A72',
      placeholder: '#8F9195',
      disabled: '#ABADB2',
      white: '#FFFFFF',
      brand: '#1450F5',
      link: '#1450F5',
    },
  },
  dark: {
    text: {
      link: '#1450F5',
    },
  },
} as const;

export const radiusTokens = {
  small: 4,
  medium: 6,
  /** Figma `radius/radius-large`; used by the CollapseGroup card theme. */
  large: 8,
  circle: 9999,
  tagRound: 128,
} as const;

export const typographyTokens = {
  data16Regular: {
    fontFamily: 'KONE Information',
    fontSize: 16,
    lineHeight: 16,
    fontWeight: '400',
  },
  data24Regular: {
    fontFamily: 'KONE Information',
    fontSize: 24,
    lineHeight: 24,
    fontWeight: '400',
  },
  footer10Regular: {
    fontFamily: 'PingFang SC',
    fontSize: 10,
    lineHeight: 16,
    fontWeight: '400',
  },
  footer10Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 10,
    lineHeight: 16,
    fontWeight: '600',
  },
  status15Semibold: {
    fontFamily: 'SF Pro Text',
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  projectStatus11Regular: {
    fontFamily: 'PingFang SC',
    fontSize: 11,
    lineHeight: 18,
    fontWeight: '400',
  },
  footer12Regular: {
    fontFamily: 'PingFang SC',
    fontSize: 12,
    lineHeight: 20,
    fontWeight: '400',
  },
  footer12Medium: {
    fontFamily: 'PingFang SC',
    fontSize: 12,
    lineHeight: 20,
    fontWeight: '500',
  },
  /** Typography 规范中的 `Footer` 12px/20 Semibold。 */
  footer12Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 12,
    lineHeight: 20,
    fontWeight: '600',
  },
  paragraph13Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  body14Regular: {
    fontFamily: 'PingFang SC',
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '400',
  },
  body14Medium: {
    fontFamily: 'PingFang SC',
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '500',
  },
  body14Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '600',
  },
  title16Regular: {
    fontFamily: 'PingFang SC',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  title16Medium: {
    fontFamily: 'PingFang SC',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  title16Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  title18Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '600',
  },
  /** Typography 规范 `Title 20/28 Semibold`。 */
  title20Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  },
  title20Medium: {
    fontFamily: 'PingFang SC',
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '500',
  },
  /** NavBar `size=large` 的页面大标题：Figma `H3 28/Semibold`。 */
  title28Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '600',
  },
  title30Medium: {
    fontFamily: 'PingFang SC',
    fontSize: 30,
    lineHeight: 44,
    fontWeight: '500',
  },
  title24Semibold: {
    fontFamily: 'PingFang SC',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
  },
} as const satisfies Record<string, TextStyle>;

export const componentTokens = {
  dataPanel: {
    cardGap: 12,
    contentGap: 12,
    paddingHorizontal: 12,
    paddingVertical: 16,
    radius: 12,
    titleGap: 8,
    titleAccentWidth: 4,
    titleAccentHeight: 14,
    titleAccentRadius: 1,
  },
  button: {
    /**
     * Figma 另有 small `32` 与 large `48`，尚未逐一读取其内边距与图标尺寸，
     * 因此只开放已确认的 extraSmall 与 medium。
     * 排版按尺寸切换：medium 用 `H7 16/Semibold`，extraSmall 用 `Body 14/Medium`。
     */
    sizes: {
      /**
       * Figma `size=extraSmall`。带文字按钮为 `61×28`、内边距 `8/3`（节点 `26544:4044`）；
       * `shape=square` + `singleIcon=true` 为 `28×28`、图标 `18×18`（节点 `26544:4056`）。
       */
      extraSmall: {
        minHeight: 28,
        paddingHorizontal: 8,
        paddingVertical: 3,
        squareSize: 28,
        iconSize: 18,
        radius: radiusTokens.medium,
      },
      /**
       * Figma `size=large`。高 `48`、内边距 `20/12`、排版 `H7 16/Semibold`。
       * 读取于 Calendar footer 的 Button 实例（节点 `27205:15150`），与 Button
       * 规范页摘要一致。`shape=square` + `singleIcon=true` 的图标槽尺寸尚未读取，
       * 因此该尺寸不提供 `squareSize` / `iconSize`，仅图标按钮不开放 `large`。
       */
      large: {
        minHeight: 48,
        paddingHorizontal: 20,
        paddingVertical: 12,
        radius: radiusTokens.medium,
      },
      /**
       * Figma `size=medium`。带文字按钮为 `83×40`、内边距 `16/8`；
       * `shape=square` + `singleIcon=true` 为 `40×40`、图标 `20×20`（节点 `26626:6269`）。
       */
      medium: {
        minHeight: 40,
        paddingHorizontal: 16,
        paddingVertical: 8,
        /** `shape=square` 的边长，等于 `minHeight`。 */
        squareSize: 40,
        /** `singleIcon=true` 时的图标槽尺寸。 */
        iconSize: 20,
        radius: radiusTokens.medium,
      },
    },
  },
  actionSheet: {
    /** 面板顶部圆角，与 Picker 一致。 */
    topRadius: 12,
    /**
     * `cancel=true` 时 cell 组与 cancel-cell 之间的 auto layout 间距。
     * 该间距透出容器底色 `background.component`，是列表型面板唯一的分组方式。
     */
    groupGap: 8,
    /** cell / description / cancel 之间的分割线宽度。 */
    dividerWidth: 0.5,
    cell: {
      /** 24 行高 + 上下各 16 内边距。 */
      minHeight: 56,
      padding: 16,
      /** 图标与文案之间的 auto layout 间距。 */
      contentGap: 8,
      iconSize: 24,
      /** 圆点徽标直径（列表型 `badge=true`）。 */
      badgeDotSize: 8,
      /** 圆点相对文案右边缘 / 上边缘的偏移，来自 Figma `left:-2 / top:-16`。 */
      badgeDotOffsetX: -2,
      badgeDotOffsetY: -16,
    },
    description: {
      /** 22 行高 + 上下各 12 内边距。 */
      minHeight: 46,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    cancel: {
      /** 24 行高 + 上下各 12 内边距。 */
      minHeight: 48,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    grid: {
      /**
       * `gird` 容器的上下内边距。`description=true` 时取消上内边距，
       * 由 description 行自身的 `12` 承担。
       */
      paddingVertical: 8,
      item: {
        paddingTop: 16,
        paddingBottom: 12,
        paddingHorizontal: 8,
        /** media 槽与标题之间的 auto layout 间距。 */
        gap: 8,
      },
      /** `item/4 columns`：4 列时的紧凑尺寸，标题用 `Foot 12/20`。 */
      compactMediaSize: 40,
      /** `item/≤3 columns`：2–3 列时的常规尺寸，标题用 `Body 14/22`。 */
      regularMediaSize: 48,
      /** icon 型 media 槽的内边距，内部图标为 24×24。 */
      mediaPadding: 8,
      mediaIconSize: 24,
      mediaRadius: radiusTokens.medium,
      mediaBorderWidth: 0.5,
      /** `align=left` 时 item 为固定宽度并左侧紧排，不再等宽填满行。 */
      leftItemWidth: 80,
      badge: {
        /** Figma `Badge 徽标`：高 16、左右内边距 4、最小内容宽 8、全圆角。 */
        minHeight: 16,
        paddingHorizontal: 4,
        minContentWidth: 8,
        radius: 999,
        /**
         * 徽标中心相对 media 槽右上角的偏移，来自 Figma
         * `left:calc(50% + 18) / top:calc(50% - 33)` 在 93.75×96 item 内的解析结果。
         */
        offsetX: -2,
        offsetY: -1,
      },
      swiper: {
        padding: 12,
        gap: 8,
        dotSize: 8,
      },
      /** Figma 宫格每行最多 4 列。 */
      maxColumns: 4,
      minColumns: 2,
    },
  },
  calendar: {
    /**
     * Figma 面板高度是显式值（容器 `375×668`），与 `375` 的展示宽度不同。
     * 标题、星期表头与底部操作固定，月份列表自行滚动。
     */
    panelHeight: 668,
    topRadius: 12,
    title: {
      /** 26 行高 + 上下各 16 内边距。 */
      minHeight: 58,
      padding: 16,
      closeIconSize: 24,
      /** close-M 在 title 行内的绝对位置，来自 Figma `left:335 / top:17`（375 基准）。 */
      closeTop: 17,
      closeRight: 16,
    },
    weekdays: {
      /** 22 行高 + 上下各 12 内边距。 */
      rowHeight: 46,
      paddingHorizontal: 16,
      paddingVertical: 12,
      /** 与日期表格一致的列间距。 */
      columnGap: 4,
    },
    month: {
      paddingHorizontal: 16,
      /** 星期表头与首个月份、以及相邻月份之间的间距。 */
      gap: 16,
      /** 月份标题与日期表格之间的间距（标题 22 行高，表格起始 y=30）。 */
      labelGap: 8,
      /** 日期行之间的间距。 */
      rowGap: 8,
      columnGap: 4,
    },
    date: {
      height: 60,
      paddingVertical: 4,
      radius: radiusTokens.medium,
      /** 日期数字行高（`H7 16/Semibold`）。 */
      lineHeight: 24,
      /** prefix / suffix 行高（`10/16 Regular`）。 */
      affixLineHeight: 16,
      /**
       * Figma 在 prefix / 日期行上使用 `margin-bottom: -2`，让三行内容在 `60`
       * 的格子里收紧，不是行高本身的变化。
       */
      affixOverlap: -2,
      /**
       * `hight-light` 与区间两端向列间隙延伸的宽度，使区间底色跨列连续。
       * 来自 Figma 的 `inset-[0_-4px]` / `right:-4` / `left:-4`，等于列间距。
       */
      bandOverhang: 4,
    },
    footer: {
      /** Button 48 高 + 上下各 16 内边距。 */
      minHeight: 80,
      padding: 16,
    },
    timePicker: {
      /** 与 Picker / DateTimePicker 相同的 header 高度，但只有居中标题。 */
      headerHeight: 58,
      /** 3 × 24 option + 2 × 16 间距 = 104。 */
      contentHeight: 104,
      /** indicator 在 timePicker 块内的绝对 y。 */
      indicatorTop: 90,
      maskHeight: 32,
    },
  },
  cascader: {
    /**
     * Figma 面板高度是显式值（容器 `h-[580px]`），与 `375` 的展示宽度不同，
     * 不是「仅供参考的画布尺寸」。宿主必须保证可用高度，内容区自行滚动。
     */
    panelHeight: 580,
    topRadius: 12,
    dividerWidth: 0.5,
    title: {
      /** 26 行高 + 上下各 16 内边距。 */
      minHeight: 58,
      padding: 16,
      gap: 16,
      closeIconSize: 24,
      /** close-M 在 Title 行内的绝对位置，来自 Figma `left:335 / top:17`（375 基准）。 */
      closeTop: 17,
      closeRight: 16,
    },
    steps: {
      paddingHorizontal: 16,
      /** 有标题时 Steps 的上内边距为 `8`；标题层隐藏时为 `16`。 */
      paddingTopWithTitle: 8,
      paddingTopWithoutTitle: 16,
      paddingBottom: 16,
      /** stepper 圆点与内容之间的 auto layout 间距。 */
      gap: 16,
      dotSize: 8,
      /** 圆点上下留白，使圆点中心与 `22` 行高的标题中心对齐。 */
      dotPaddingVertical: 7,
      dotBorderWidth: 1,
      connectorWidth: 1,
      /** 已选层级在标题下方的留白，也是连接线的长度来源。 */
      completedPaddingBottom: 16,
      titleGap: 16,
      chevronSize: 16,
      /** Figma `step` 轴当前只定义 1–4 层。 */
      minStepCount: 1,
      maxStepCount: 4,
    },
    tabs: {
      height: 48,
      itemPaddingHorizontal: 16,
      /** 当前层级下方的指示条。 */
      trackHeight: 3,
      trackWidth: 16,
      trackRadius: 999,
    },
    subtitle: {
      /** 20 上内边距 + 22 行高 + 8 下内边距。 */
      minHeight: 50,
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 8,
    },
    option: {
      /** 24 行高 + 上下各 16 内边距。 */
      minHeight: 56,
      paddingLeft: 16,
      paddingRight: 16,
      paddingVertical: 16,
      /** 文案与勾选槽之间的 auto layout 间距。 */
      gap: 16,
      indicatorSize: 24,
    },
  },
  checkbox: {
    rowMinHeight: 56,
    rowWithDescriptionMinHeight: 82,
    paddingHorizontal: 16,
    paddingVertical: 16,
    indicatorSize: 24,
    /**
     * `check circle` 圆形的视觉直径。填充态 SVG 在 `24×24` 视图框内绘制的圆为
     * 半径 `10.5`（`1.5`–`22.5`）即直径 `21`；未选中描边圆必须取同一直径并在
     * `24` 槽位内居中，否则勾选前后圆会出现 `3` 的尺寸跳变。
     */
    circleIndicatorDiameter: 21,
    indicatorContentGap: 8,
    titleDescriptionGap: 4,
    dividerWidth: 0.5,
    glyphStrokeWidth: 1.5,
    checkWidth: 18.5758,
    checkHeight: 12.7634,
    mixedWidth: 12,
    card: {
      minHeight: 52,
      paddingLeft: 24,
      paddingRight: 8,
      paddingVertical: 6,
      borderWidth: 1.5,
      radius: 6,
      indicatorSize: 28,
      gap: 6,
    },
  },
  collapse: {
    /** 24 行高 + 上下各 16 内边距 = 56，标题单行时的 header 基准高度。 */
    headerMinHeight: 56,
    /** header 与内容区共用的左内边距，位于面板容器上。 */
    paddingLeft: 16,
    /**
     * 右内边距。`expandicon=true` 时由 Operation 槽承担，
     * `expandicon=false` 时由 header 行本身承担；内容区始终自行承担。
     */
    paddingRight: 16,
    headerPaddingVertical: 16,
    /** 标题、操作说明与 chevron 之间的 auto layout 间距。 */
    headerGap: 4,
    /** chevron-down 图形尺寸；展开时旋转 180°。 */
    iconSize: 24,
    /** header 与展开内容区底部分割线宽度。 */
    dividerWidth: 0.5,
    contentPaddingVertical: 16,
    group: {
      /** `theme=card` 使用 `radius/radius-large` 并裁切子面板圆角。 */
      cardRadius: radiusTokens.large,
      /** Figma CollapseGroup 当前只定义 2–5 个面板。 */
      minItemCount: 2,
      maxItemCount: 5,
    },
  },
  divider: {
    /**
     * Figma 分割线线宽。所有变体（实线 / 虚线、水平 / 垂直、带文字段落）
     * 导出的 SVG 均为 `stroke-width="0.5"`，与 Checkbox / Collapse 的
     * `dividerWidth` 一致，不要退化为 `StyleSheet.hairlineWidth`。
     */
    strokeWidth: 0.5,
    /** 虚线样式的 dash 长度，来自 Figma `stroke-dasharray="2 2"`。 */
    dashLength: 2,
    /** 虚线样式的 dash 间隙，来自 Figma `stroke-dasharray="2 2"`。 */
    dashGap: 2,
    /**
     * 垂直分割线线长基准，来自 Figma 垂直分割线用例 `24387:6040`
     * （Body 14/22 文字行内线长 14）。组件本体不定义固定线长，
     * 调用方可按所在行高覆盖。
     */
    verticalLength: 14,
    content: {
      /** 带文字变体容器高度，等于 Foot 12/20 的行高。 */
      rowHeight: 20,
      /** 线段与文字之间的 auto layout 间距。 */
      gap: 8,
      /** `align=left` / `align=right` 时靠边一侧线段的固定长度。 */
      shortSegmentLength: 16,
    },
  },
  link: {
    /** Figma Link 容器圆角，见 Picker 内嵌 Link 实例。 */
    radius: 3,
    sizes: {
      /** 当前仅读取到 `size=medium`；其余尺寸未在已读节点中出现。 */
      medium: {
        /** Body 14/22 行高即 Link 的视觉高度（无内边距）。 */
        minHeight: 22,
        /** 视觉高度不等于触控热区，用 hitSlop 扩展且不改变布局。 */
        hitSlopHorizontal: 8,
        hitSlopVertical: 11,
      },
    },
  },
  picker: {
    topRadius: 12,
    paddingBottom: 16,
    headerHeight: 58,
    /**
     * Figma 当前 `4 columns + title=false` 变体为 375×256、header 56；
     * 其余 7 个变体为 375×258、header 58。保留该差异，不静默归一。
     */
    headerHeightWithoutTitleFourColumns: 56,
    headerPaddingHorizontal: 16,
    headerPaddingVertical: 16,
    headerGap: 4,
    /** indicator 在 375 基准面板中的绝对 y；8 个变体均固定为 130。 */
    indicatorTop: 130,
    /** 5 × optionHeight + 4 × optionGap = 184。 */
    contentHeight: 184,
    contentPaddingHorizontal: 16,
    visibleOptionCount: 5,
    optionHeight: 24,
    optionGap: 16,
    optionPaddingHorizontal: 8,
    /** optionHeight + optionGap，滚动吸附步距。 */
    snapInterval: 40,
    indicatorHeight: 40,
    maskHeight: 48,
    minColumnCount: 1,
    maxColumnCount: 4,
  },
  dateTimePicker: {
    /**
     * DateTimePicker（Figma `24386:5248`）的面板几何与 Picker 完全一致
     * （顶部圆角 12、内容区 184、option 24 + 间距 16、indicator 绝对 y=130、
     * 渐隐 mask 48、底部内边距 16），因此共用 `componentTokens.picker`。
     * 这里只登记该节点自己的轴。
     */
    /** 20 个变体（10 个 mode × title 有/无）的 header 均为 58，不存在 Picker 的 56 特例。 */
    headerHeight: 58,
    /** `mode=date with second` 为 6 列，是当前节点的最大列数。 */
    maxColumnCount: 6,
  },
  navBar: {
    /** Figma `NavBar 导航栏 - H5`（`27445:26679`）：`size=default` 为 48，`size=large` 为 104。 */
    height: 48,
    largeHeight: 104,
    /** 返回 / 关闭 / 首页 / 更多图标的实例尺寸，基准画布 16 放大到 24。 */
    iconSize: 24,
    /** 图标距屏幕边缘的内边距。 */
    edgePadding: 12,
    /** 同一侧相邻图标之间的间距。 */
    actionGap: 12,
    /** `type=left` 时标题在有返回箭头时的左边距（12 + 24 + 8），无返回箭头时为 `titleInsetLeftNoBack`。 */
    titleInsetLeft: 44,
    titleInsetLeftNoBack: 20,
    /** 搜索框：`32` 高、全圆角、左右 `12` 内边距，与图标之间 `4`；整体基准宽 `248`。 */
    searchHeight: 32,
    searchPaddingHorizontal: 12,
    searchGap: 4,
    searchIconSize: 20,
    searchWidth: 248,
    /** `size=large`：返回行之后，大标题距顶 52、距底 16。 */
    largeTitleTop: 52,
    /** 单个图标按钮的最小触控尺寸，视觉尺寸仍为 `iconSize`。 */
    minTouchSize: 48,
  },
  filterBar: {
    /** Figma row height for the filter trigger line (Frame 1000015803, 344x20). */
    rowMinHeight: 20,
    /** Auto-layout gap between filter triggers. */
    itemGap: 24,
    /** Gap between the selected-value label and the caret icon. */
    labelIconGap: 2,
    /** caret-down-small graphic size. */
    iconSize: 16,
    /** Minimum touch target; the 20px visual height is not the hit area. */
    minTouchSize: 44,
    /** Figma defines at most four triggers in one filter row. */
    maxItems: 4,
  },
  progress: {
    line: {
      /** 轨道与 inner 的高度；`343` 是展示基准宽度，实际由父容器决定。 */
      trackHeight: 6,
      /** 轨道与右侧百分比 / 状态图标之间的 auto layout 间距。 */
      contentGap: 8,
      /** 右侧百分比文案与状态图标槽的固定宽度。 */
      labelWidth: 36,
      /** `label=true` 时状态图标槽的高度，决定该变体的整体行高 22。 */
      iconSlotHeight: 22,
      iconSize: 20,
    },
  },
  fab: {
    /**
     * Figma `Light/Shadow/2`：`0 4 10 rgba(0,0,0,0.1)`，spread 0。
     * 四个主题、四档尺寸的全部 64 个变体共用同一组阴影。
     */
    shadow: {
      color: '#000000',
      offsetY: 4,
      opacity: 0.1,
      radius: 10,
      /** Android 没有等价的 offset/radius 组合，用 `elevation` 近似同一层级。 */
      elevation: 4,
    },
    /** 图标与文案之间的 auto layout 间距（仅 `text=true`）。 */
    contentGap: 4,
    /** `square` / `rectangle` 的圆角，Figma `radius/radius-medium`。 */
    squareRadius: radiusTokens.medium,
    sizes: {
      large: {
        /** `text=false` 时的固定边长。 */
        boxSize: 48,
        iconSize: 24,
        /** `text=true` 时的内边距；行高 24 + 上下 12 = 48。 */
        paddingHorizontal: 20,
        paddingVertical: 12,
      },
      medium: {
        boxSize: 40,
        iconSize: 20,
        paddingHorizontal: 16,
        paddingVertical: 8,
      },
      small: {
        boxSize: 32,
        iconSize: 18,
        paddingHorizontal: 12,
        paddingVertical: 5,
      },
      extraSmall: {
        boxSize: 28,
        iconSize: 18,
        paddingHorizontal: 8,
        paddingVertical: 3,
      },
    },
    /**
     * `small` / `extraSmall` 的 `28` / `32` 小于推荐触控尺寸。该尺寸由 Figma 指定，
     * 组件不自行改变视觉大小，调用方在密集布局中需自行评估热区。
     */
    minTouchSize: 44,
  },
  sideBar: {
    /** Figma `SideBar 侧边栏` 组件集的基准宽度（103×667），高度由父容器决定。 */
    width: 103,
    /**
     * `item/line` 与 `item/tag` 的基准行高均为 56。单行文案时由内边距与 24 行高
     * 自然得到；长文案换行后行高增加，不得按 56 写死。
     */
    itemMinHeight: 56,
    /** 图标与文案间距，仅 `icon=true` 变体存在。 */
    contentGap: 2,
    /** `app` 图标槽尺寸。 */
    iconSize: 20,
    line: {
      /** `item/line` 的行内边距。 */
      padding: 16,
      /** 选中指示条：贴左边缘垂直居中的品牌色胶囊，3 宽 14 高。 */
      indicatorWidth: 3,
      indicatorHeight: 14,
      /**
       * 选中项右侧上下各一个 9×9 的反向圆角缺口（Figma `suffix` / `prefix`），
       * 用容器底色填充，使白色选中块与右侧内容面板连成一片。
       */
      notchSize: 9,
    },
    tag: {
      /** `item/tag` 外层内边距；内层 tag 自身再留一层同值内边距。 */
      outerPadding: 8,
      innerPadding: 8,
      /** 选中 tag 的圆角，Figma `radius/radius-medium`。 */
      radius: 6,
    },
    /** 圆点徽标直径（`badge=true`）。 */
    badgeDotSize: 8,
    /**
     * 圆点相对文案尾端 0×0 锚点的偏移。Figma 为 `left:calc(50%+4)` /
     * `top:calc(50%-8)` 搭配 `-translate-1/2`，在 0 尺寸锚点上折算为 `0 / -12`。
     */
    badgeDotOffsetX: 0,
    badgeDotOffsetY: -12,
    /** 56 的视觉行高已达平台最小触控尺寸，无需额外 hitSlop。 */
    minTouchSize: 44,
  },
  /**
   * Figma China Design System for web · `Radio 单选框`（`43606:304677`）。
   * 本包没有移动端 Radio 稿，按 Web 稿的数值实现；Web 稿的 `radius/radius-small` 为 2、
   * `radius/radius-default` 为 4，与本包 `radiusTokens`（4 / 6）不同源，因此单独登记。
   */
  radio: {
    /** `item/unit/radio`：16 圆形，描边 1（圆心半径 7.5），选中内点半径 4。 */
    unitSize: 16,
    unitStrokeWidth: 1,
    unitDotRadius: 4,
    /** `Radio 单选`：圆圈与文案间距 8。 */
    labelGap: 8,
    /** `Radio-Group 单选组`：选项横向间距 16。 */
    groupGap: 16,
    button: {
      /** 填充型按钮组外框：内边距 2、项间距 4、圆角 4（Web `radius-default`）。 */
      filledGroupPadding: 2,
      filledGroupGap: 4,
      filledGroupRadius: 4,
      /** 填充型单项圆角 2（Web `radius-small`）。 */
      filledItemRadius: 2,
      /** 描边型首尾项的外侧圆角 3。 */
      outlineEndRadius: 3,
      outlineBorderWidth: 1,
      /**
       * 各尺寸单项内边距。`filled` 为填充型，`outline` 为描边型（Figma 描边在内侧，
       * 实现时上下内边距要减去 1 的边框）。文字：small `Foot 12`、medium `Body 14`、large `H7 16`，均为 Regular。
       */
      size: {
        small: { paddingHorizontal: 8, filledPaddingVertical: 0, outlinePaddingVertical: 2 },
        medium: { paddingHorizontal: 16, filledPaddingVertical: 3, outlinePaddingVertical: 5 },
        large: { paddingHorizontal: 24, filledPaddingVertical: 6, outlinePaddingVertical: 8 },
      },
    },
  },
  /** Figma `Tabs 选项卡`（规范页 `24386:5243`，组件集 `27382:26465`）。 */
  tabs: {
    /** 选项卡行高，`normal` / `tag` / `card` 三种主题、两档尺寸均为 48。 */
    height: 48,
    /** `item/normal-*` 与 `item/card*` 的左右内边距。 */
    itemPaddingHorizontal: 16,
    /** 图标与文案间距（`icon=on`）。 */
    contentGap: 2,
    /** 图标槽：`size=small` 18，`size=large` 20。 */
    iconSize: { small: 18, large: 20 },
    /** `normal` / `tag` 主题底部 0.5 描边（`component-stroke`），`card` 主题没有。 */
    dividerWidth: 0.5,
    /** `bottomline=on`：选中项底部居中的品牌色 track，16×3、全圆角。 */
    track: { width: 16, height: 3 },
    tag: {
      /** `item/tag` 外层内边距（左右 4、上下 8），内层胶囊高 32、左右 16。 */
      outerPaddingHorizontal: 4,
      outerPaddingVertical: 8,
      capsuleHeight: 32,
      capsulePaddingHorizontal: 16,
    },
    card: {
      /** 选中卡片顶部圆角，同时也是底部两侧反向圆角缺口（`union`）的尺寸。 */
      radius: 9,
    },
    badge: {
      dotSize: 8,
      /** 徽标相对文案尾端 0 尺寸锚点的水平偏移。 */
      offsetX: -4,
      /**
       * 徽标相对文案垂直中线的偏移。`normal` 稿为 `-15`；`tag` 的锚点多一层 `pb-10`，
       * 折算为 `-20`；`size=large` 在稿中再上移 1。
       */
      offsetY: { normal: -15, tag: -20 },
      largeExtraOffsetY: -1,
      /** 数字徽标：高 16、左右 4、最小宽 16，锚点占位 20（稿中 `px-10` 的 0 尺寸锚点）。 */
      countHeight: 16,
      countPaddingHorizontal: 4,
      countMinWidth: 16,
      countReserveWidth: 20,
    },
  },
  projectStatusTag: {
    width: 48,
    height: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
    contentGap: 2,
    iconSize: 12,
    radius: 11,
  },
  tag: {
    borderWidth: 1,
    sizes: {
      extraLarge: {
        minHeight: 40,
        paddingHorizontal: 16,
        paddingVertical: 9,
        iconSize: 16,
        contentGap: 4,
        closeGap: 12,
        radius: 6,
      },
      large: {
        minHeight: 28,
        paddingHorizontal: 10,
        paddingVertical: 3,
        iconSize: 16,
        contentGap: 4,
        closeGap: 8,
        radius: 4,
      },
      medium: {
        minHeight: 24,
        paddingHorizontal: 8,
        paddingVertical: 2,
        iconSize: 14,
        contentGap: 4,
        closeGap: 8,
        radius: 4,
      },
      small: {
        minHeight: 20,
        paddingHorizontal: 6,
        paddingVertical: 2,
        iconSize: 12,
        contentGap: 2,
        closeGap: 4,
        radius: 4,
      },
    },
  },
  checkTag: {
    sizes: {
      extraLarge: {
        minHeight: 40,
        paddingHorizontal: 16,
        paddingVertical: 9,
        iconSize: 16,
        contentGap: 4,
        radius: 6,
      },
      large: {
        minHeight: 32,
        paddingHorizontal: 10,
        paddingVertical: 5,
        iconSize: 16,
        contentGap: 4,
        radius: 4,
      },
      medium: {
        minHeight: 24,
        paddingHorizontal: 8,
        paddingVertical: 2,
        iconSize: 14,
        contentGap: 4,
        radius: 4,
      },
      small: {
        minHeight: 20,
        paddingHorizontal: 6,
        paddingVertical: 2,
        iconSize: 12,
        contentGap: 2,
        radius: 4,
      },
    },
  },
} as const;
/**
 * 数据可视化图表 Token。
 *
 * 来源：Figma `China Data Visualization`（file key `f4nG73gc9qgxn2vwk0GElY`）
 * 节点 `202:2`（折线图 LineChart）。颜色取自 Light 画板 `212:8227` 与 Dark 画板
 * `2456:16642` 的变量定义（`Theme/*`、`Text/*`、`Axes/*`）。
 *
 * 图表有独立的 Light / Dark 取值，不并入 `colorThemes`：图表在 Dark 下的底色是
 * `#141414` 的卡片，与页面级 Dark 映射无关。
 */
export const chartTokens = {
  themes: {
    light: {
      /** `Theme/Background`。 */
      background: '#FFFFFF',
      /** `Text/title`：主标题、图例文字、提示框数值。 */
      title: '#141414',
      /** `Text/subtitle`。 */
      subtitle: '#727272',
      /** `Text/axis label`。 */
      axisLabel: '#727272',
      /** `Text/legend text`：提示框内的分类名与图例名。 */
      legendText: '#727272',
      /** `Axes/gridline`。 */
      gridline: '#DDDDDD',
      /** `Axes/axisline`。 */
      axisline: '#727272',
      /** `Axes/tooltip axis`：提示框十字准线与区域高亮边线。 */
      tooltipAxis: '#A1B9FB',
      /** `Theme/Tooltip background`。 */
      tooltipBackground: '#FFFFFF',
      /** 折线标记点填充。Light 稿为白色，Dark 稿为卡片底色，均等于 `background`。 */
      markerFill: '#FFFFFF',
    },
    dark: {
      background: '#141414',
      title: '#FFFFFF',
      subtitle: '#D0D0D0',
      axisLabel: '#D0D0D0',
      legendText: '#D0D0D0',
      gridline: '#4F4F4F',
      axisline: '#D0D0D0',
      tooltipAxis: '#A1B9FB',
      tooltipBackground: '#2B2B2B',
      markerFill: '#141414',
    },
  },
  /**
   * `Theme/Categorical/color-1..3`。Figma 目前只定义 3 个系列色，
   * 超过 3 个系列时由调用方显式传入 `series[].color`，组件不自行补色。
   */
  categorical: ['#4373F7', '#0DD2E1', '#FFCB49'],
  card: {
    radius: 12,
    paddingHorizontal: 28,
    paddingTop: 14,
    /** 默认 / 对称折线图为 `28`；`mirror` 与 `opposed` 版式在稿中为 `16` / `14`。 */
    paddingBottom: 28,
    paddingBottomMirror: 16,
    paddingBottomOpposed: 14,
    /** Figma 展示卡片 `500×320` 的高度基准。 */
    height: 320,
    /** `drop-shadow(0 0 15 rgba(0,0,0,0.04))`。 */
    shadow: {
      color: '#000000',
      opacity: 0.04,
      radius: 15,
    },
  },
  header: {
    rowHeight: 24,
    /** 标题行与图表主体的间距。`mirror` / `opposed` 版式为 `10`。 */
    gap: 12,
    gapCompact: 10,
    subtitleHeight: 20,
    legendGap: 12,
    legendItemGap: 4,
    legendMarker: {
      width: 20.5,
      height: 9,
      segmentLength: 5,
      circleRadius: 3.8,
      circleStrokeWidth: 1.4,
    },
  },
  axis: {
    /** y 轴数字列宽，含右侧 `8` 的间距。 */
    yLabelColumnWidth: 29,
    yLabelGap: 8,
    /** `opposed` 版式右侧 y 轴数字列宽。 */
    yLabelColumnWidthRight: 28,
    gridStrokeWidth: 1,
    gridDash: [2, 2],
    axisStrokeWidth: 1,
    /** 基线下方 x 轴文字区高度（`4` 间距 + 上下 `4` 内边距 + 文字行高）。 */
    xLabelZoneHeight: 28,
    xLabelOffset: 8,
    /** 第一个 / 最后一个数据点距画布左 / 右边缘的距离（默认版式）。 */
    plotInsetStart: 52,
    plotInsetEnd: 33,
    /** `mirror` / `opposed` 版式点位与 y 轴数字列之间的留白。 */
    plotInsetCompact: 24,
    /** 默认版式 y 轴最大刻度数（网格线条数）。 */
    tickIntervals: 5,
    tickIntervalsMirror: 4,
    label: {
      fontFamily: 'PingFang SC',
      fontSize: 12,
      lineHeight: 15,
      fontWeight: '400',
      letterSpacing: 0.6,
    },
    /** `mirror` 版式的轴数字为 `10`，字间距 `0.5`。 */
    labelCompact: {
      fontFamily: 'PingFang SC',
      fontSize: 10,
      lineHeight: 13,
      fontWeight: '400',
      letterSpacing: 0.5,
    },
  },
  series: {
    lineWidth: 2,
    /** `mirror` 版式在稿中为 `2`，`opposed` 版式为 `1`。 */
    lineWidthOpposed: 1,
    markerRadius: 2.92,
    markerStrokeWidth: 1.5,
    /** 面积填充：`fill-opacity` 取自面积折线 / 区域高亮的 SVG。 */
    areaOpacity: 0.2,
    areaOpacityOpposed: 0.8,
  },
  highlight: {
    opacity: 0.2,
    edgeDash: [1.5, 3],
  },
  tooltip: {
    radius: 8,
    padding: 12,
    minWidth: 144,
    rowGap: 4,
    columnGap: 16,
    offset: 8,
    dotSize: 9,
    dotGap: 4,
    crosshairDash: [1.5, 3],
    shadow: {
      color: '#000000',
      opacity: 0.23,
      radius: 3,
      offsetX: 1,
      offsetY: 1,
    },
  },
} as const;
