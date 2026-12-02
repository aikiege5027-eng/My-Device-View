import { componentTokens } from '@kone/mobile-design-system';

/**
 * 设备详情 V1 里各张数据卡片（设备最新事件 / 实时数据 / 数据统计）统一的内边距。
 * 左右沿用数据面板的 12，上下比数据面板默认的 16 收紧到 10。
 */
export const v1CardPadding = {
  horizontal: componentTokens.dataPanel.paddingHorizontal,
  vertical: 10,
} as const;
