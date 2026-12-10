import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Dialog, colorThemes, radiusTokens } from '@kone/mobile-design-system';

/**
 * AI 分析结果的「准确 / 不准确」反馈按钮，样式取自 My Device View `16630:6206`：
 * 两个 28×28 圆形按钮、`brand.light` 底、品牌色图标、间距 12。
 * 图标与语音朗读按钮一致放大为 20（参考稿为 18）。
 *
 * 图标（Design Token China Icon）：
 * - 未选中：`good`（612:990）；「不准确」用同一图形上下翻转，与设计稿 `bad` 实例的 `-scale-y` 一致。
 * - 选中：`good-filled`（612:991）/ `bad-filled`（612:887），同样上下翻转得到「不准确」。
 *   原 SVG 用 `<use>` + `<mask>` 画一圈与填充同色、只落在形状内部的描边，视觉上等于纯填充；
 *   截图工具（html2canvas）不渲染 `<use>`，因此这里合并为直接填充的路径，外观不变。
 */
const GOOD_OUTLINE = {
  viewBox: '0 0 18 18',
  d: 'M5.625 6.75L8.4375 1.6875H10.125C10.7463 1.6875 11.25 2.19118 11.25 2.8125V5.625V6.75H12.375H14.3091C15.041 6.75 15.578 7.43781 15.4005 8.14785L13.713 14.8979C13.5878 15.3987 13.1379 15.75 12.6216 15.75H3.375C2.75368 15.75 2.25 15.2463 2.25 14.625V7.875C2.25 7.25368 2.75368 6.75 3.375 6.75H5.625ZM5.625 7.875H3.375V14.625H5.625V7.875ZM6.75 14.625H12.6216L14.3091 7.875H11.25H10.125V6.75V2.8125H9.09945L6.75 7.04152V14.625Z',
  evenOdd: true,
};
const GOOD_FILLED = {
  viewBox: '0 0 16 16',
  d: 'M5.5 6L8 1.5H9C9.55228 1.5 10 1.94772 10 2.5V6H12.7192C13.3698 6 13.8472 6.61139 13.6894 7.24254L12.1894 13.2425C12.0781 13.6877 11.6781 14 11.2192 14H5.5V6ZM4.5 6H3C2.44772 6 2 6.44772 2 7V13C2 13.5523 2.44772 14 3 14H4.5V6Z',
  evenOdd: false,
};

const colors = colorThemes.light;
const BUTTON_SIZE = 28;
const ICON_SIZE = 20;

type Feedback = 'accurate' | 'inaccurate' | null;

function ThumbIcon({ down, filled }: { down: boolean; filled: boolean }) {
  const icon = filled ? GOOD_FILLED : GOOD_OUTLINE;
  return (
    <View style={down ? styles.flipped : undefined}>
      <Svg height={ICON_SIZE} viewBox={icon.viewBox} width={ICON_SIZE}>
        <Path
          clipRule={icon.evenOdd ? 'evenodd' : undefined}
          d={icon.d}
          fill={colors.brand.default}
          fillRule={icon.evenOdd ? 'evenodd' : undefined}
        />
      </Svg>
    </View>
  );
}

function FeedbackButton({
  down,
  label,
  onPress,
  selected,
}: {
  down: boolean;
  label: string;
  onPress: () => void;
  selected: boolean;
}) {
  return (
    <Pressable
      accessibilityHint={selected ? `取消「${label}」反馈` : `反馈 AI 分析结果${label}`}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <ThumbIcon down={down} filled={selected} />
    </Pressable>
  );
}

/**
 * 「准确」「不准确」二选一，点已选中的那个即取消；选中时图标换成实心版本，底色不变。
 * 点「不准确」（从未选中到选中）时弹出「用户反馈」输入弹窗，可填写不准确的原因：
 * 「提交反馈」与「暂不反馈」都会关闭弹窗，「不准确」保持选中；原因只保存在当前页面（演示用，不提交）。
 */
export function AiFeedbackButtons() {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [reasonDialogVisible, setReasonDialogVisible] = useState(false);
  const [reason, setReason] = useState('');
  const [submittedReason, setSubmittedReason] = useState('');

  const toggleAccurate = () => setFeedback((current) => (current === 'accurate' ? null : 'accurate'));
  const toggleInaccurate = () => {
    if (feedback === 'inaccurate') {
      setFeedback(null);
      return;
    }
    setFeedback('inaccurate');
    setReason(submittedReason);
    setReasonDialogVisible(true);
  };
  const closeReasonDialog = () => setReasonDialogVisible(false);
  const submitReason = () => {
    setSubmittedReason(reason.trim());
    setReasonDialogVisible(false);
  };

  return (
    <>
      <FeedbackButton down={false} label="准确" onPress={toggleAccurate} selected={feedback === 'accurate'} />
      <FeedbackButton down label="不准确" onPress={toggleInaccurate} selected={feedback === 'inaccurate'} />
      {/* 输入类弹窗：样式取自 Figma「Dialog with Input」示例 27360:22499（标题 + 正文 + 输入框 + 文字按钮 footer，无关闭按钮）。 */}
      <Dialog
        footer={{
          buttonLayout: 'horizontal',
          buttonTheme: 'text',
          cancel: { label: '暂不反馈', onPress: closeReasonDialog },
          confirm: { label: '提交反馈', onPress: submitReason },
        }}
        // 说明文字放在标题下方的正文区（content=true），输入框只留简短占位。
        description="您觉得不准确的原因是？"
        input={{
          accessibilityLabel: '不准确的原因',
          onChangeText: setReason,
          placeholder: '请详细描述您的想法……',
          value: reason,
        }}
        onClose={closeReasonDialog}
        showCloseButton={false}
        title="用户反馈"
        visible={reasonDialogVisible}
      />
    </>
  );
}

const styles = StyleSheet.create({
  /** 只有图标的 28×28 圆形按钮，与语音朗读按钮一致（曾试过图标旁加「准确 / 不准确」文字，用户撤回）。 */
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radiusTokens.circle,
    backgroundColor: colors.brand.light,
  },
  /** 设计稿里「不准确」是「准确」图形的上下翻转。 */
  flipped: { transform: [{ scaleY: -1 }] },
  pressed: { opacity: 0.72 },
});
