import React, { PropsWithChildren, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextStyle,
} from 'react-native';

import { CloseMIcon } from '../icons';
import { Divider } from './Divider';
import { colorThemes, componentTokens, radiusTokens, typographyTokens } from '../designTokens';

/**
 * `contentBehavior=fit` 时卡片的最大高度，取 Dialog 长内容变体节点 `27360:22420`
 * 的自身高度；正文超出后只滚动正文区。
 */
const FIT_CARD_MAX_HEIGHT = 400;
/**
 * 正文滚动指示条，Figma `27360:22420` 的 `scrollbar`：宽 `4`、圆角 `2`、
 * `component-border` 50% 透明度、距卡片右边缘 `16`。
 */
const SCROLLBAR_WIDTH = 4;
const SCROLLBAR_RIGHT_INSET = 16;
const SCROLLBAR_OPACITY = 0.5;
/**
 * 指示条长度按「可视高度 / 内容高度」等比计算。Figma 给的 `64` 是该示例内容量下的
 * 静态结果，不是固定值；这里只约定一个下限，避免内容极长时指示条细到看不见。
 */
const SCROLLBAR_MIN_THUMB_HEIGHT = 24;
/**
 * 文字按钮 footer（`27360:21890`）总高 `56`（`16` + `H7` 行高 `24` + `16`），顶部 `0.5` 分割线包含在这 `56` 之内，
 * 所以按钮区高 `55.5`，中间垂直分割线同长。分割线若叠在 `56` 之外，卡片高度会变成 `x.5`，
 * 居中后 `0.5` 的横线落在半个像素上被抗锯齿糊掉，看起来就没有了。
 */
const TEXT_FOOTER_HEIGHT = 56;
const TEXT_FOOTER_BUTTON_HEIGHT = TEXT_FOOTER_HEIGHT - componentTokens.divider.strokeWidth;

export type DialogAction = {
  accessibilityHint?: string;
  label: string;
  onPress: () => void;
};

export type DialogFooter =
  | {
      /**
       * 双按钮的排列方向。`vertical`（节点 `27360:21892`）确认在上、取消在下；
       * `horizontal`（节点 `27360:21894`）取消在左、确认在右，两个按钮等宽。
       */
      buttonLayout: 'horizontal' | 'vertical';
      buttonTheme: 'base';
      cancel: DialogAction;
      confirm: DialogAction;
    }
  | {
      /**
       * `confirm-btn=true, cancel-btn=true, button-layout=horizontal, button-theme=text`
       * （节点 `27360:21890`）：顶部 `0.5` 分割线，两个等宽文字按钮（内边距 `20/16`、
       * `H7 16/Semibold`，取消为 `text-color-primary`、确认为 `text-color-brand`），中间一条垂直分割线；
       * footer 本身没有内边距，卡片内容区自己补 `24` 的下内边距。
       */
      buttonLayout: 'horizontal';
      buttonTheme: 'text';
      cancel: DialogAction;
      confirm: DialogAction;
    }
  | {
      /**
       * Figma `item/footer` 的 `confirm-btn=true, cancel-btn=false` 变体
       * （节点 `27360:21891`）：单按钮没有 `button-layout` 轴，footer 高 `88`
       * （`24` 内边距 + `40` 按钮 + `24` 内边距），按钮占满内容宽度。
       */
      buttonLayout?: never;
      buttonTheme: 'base';
      cancel?: never;
      confirm: DialogAction;
    };

/**
 * Figma `input=true` 变体（`title=true, content=false, input=true`，节点 `27360:22227`）的输入区：
 * 标题下方 `16`、`bg-color-component` 底、圆角 `radius-medium`、内边距 `16/12`、`H7 16/Regular`，
 * 占位文字为 `text-color-placeholder`。Figma 只定义了静置的占位态，没有聚焦、错误、字数限制等状态。
 */
export type DialogInput = {
  /** 缺省时使用 `placeholder`。 */
  accessibilityLabel?: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  value: string;
};

export type DialogProps = PropsWithChildren<{
  accessibilityLabel?: string;
  contentBehavior?: 'fit' | 'scroll';
  /**
   * Figma `content=true` 的正文。传字符串时按 `H7 16/Regular` + `text-color-secondary`
   * 居中渲染；传节点时原样渲染，用于正文本身是组合内容的场景（如进度条 + 状态行），
   * 两种形式都落在标题下方 `8` 间距的内容流里。
   */
  description?: ReactNode;
  footer?: DialogFooter;
  /** Figma `input` 轴。传入时在标题（及正文）下方显示输入框。 */
  input?: DialogInput;
  onClose: () => void;
  showCloseButton?: boolean;
  title: string;
  visible: boolean;
}>;

/**
 * Design-system Dialog supporting the Figma-defined content dialog plus two
 * `item/footer` variants: the vertical base-button pair used by confirmation
 * and selection scenarios, and the confirm-only single base button.
 */
/** 淡出期间需要继续渲染的那部分 props，见 `lastVisibleContent`。 */
type DialogContent = {
  accessibilityLabel: string | undefined;
  children: ReactNode;
  description: ReactNode;
  footer: DialogFooter | undefined;
  input: DialogInput | undefined;
  showCloseButton: boolean;
  title: string;
};

export function Dialog({
  accessibilityLabel,
  children,
  contentBehavior = 'fit',
  description,
  footer,
  input,
  onClose,
  showCloseButton = true,
  title,
  visible,
}: DialogProps) {
  /**
   * `Modal` 的淡出有 250ms，而调用方通常把「显示哪一份内容」和 `visible` 绑在同一份
   * 状态上（关闭时把选中项置空），于是淡出期间弹窗会先被清空，只剩一张空白卡片和
   * footer 在渐隐——看起来就是关闭后的残影。
   *
   * 这里锁存最后一次可见时的内容，不可见时继续用它渲染，让淡出播放的仍是用户刚看到
   * 的那一屏。`visible` 与 `onClose` 不锁存，关闭时序完全不变。
   */
  const content: DialogContent = {
    accessibilityLabel,
    children,
    description,
    footer,
    input,
    showCloseButton,
    title,
  };
  const lastVisibleContent = useRef(content);
  if (visible) lastVisibleContent.current = content;
  const shown = visible ? content : lastVisibleContent.current;

  const hasContent = shown.children != null;
  const hasFooter = shown.footer != null;
  const horizontalFooter = shown.footer?.buttonLayout === 'horizontal';
  const textFooter = shown.footer?.buttonTheme === 'text';
  /**
   * footer 按钮的渲染顺序由 Figma 变体决定：`vertical`（`27360:21892`）确认在上、
   * 取消在下；`horizontal`（`27360:21894`）取消在左、确认在右。顺序相反，所以按
   * 布局组装而不是写死。
   */
  const footerButtons: readonly { action: DialogAction; role: 'cancel' | 'confirm' }[] =
    shown.footer === undefined
      ? []
      : shown.footer.cancel === undefined
        ? [{ action: shown.footer.confirm, role: 'confirm' }]
        : horizontalFooter
          ? [
            { action: shown.footer.cancel, role: 'cancel' },
            { action: shown.footer.confirm, role: 'confirm' },
          ]
          : [
            { action: shown.footer.confirm, role: 'confirm' },
            { action: shown.footer.cancel, role: 'cancel' },
          ];
  const confirmButtonRef = useRef<View>(null);
  const titleRef = useRef<Text>(null);

  /** 正文滚动区的几何，用来按比例算滚动指示条。`top` 是滚动区在卡片内的纵向起点。 */
  const [scrollArea, setScrollArea] = useState({ height: 0, top: 0 });
  const [scrollContentHeight, setScrollContentHeight] = useState(0);
  const [scrollOffset, setScrollOffset] = useState(0);

  const scrollableOverflow = Math.max(0, scrollContentHeight - scrollArea.height);
  const showScrollbar = hasContent && scrollArea.height > 0 && scrollableOverflow > 1;
  const thumbHeight = showScrollbar
    ? Math.max(
      SCROLLBAR_MIN_THUMB_HEIGHT,
      (scrollArea.height / scrollContentHeight) * scrollArea.height,
    )
    : 0;
  const thumbTop = showScrollbar
    ? scrollArea.top
      + (Math.min(Math.max(scrollOffset, 0), scrollableOverflow) / scrollableOverflow)
      * (scrollArea.height - thumbHeight)
    : 0;

  useEffect(() => {
    if (!visible) return undefined;

    const focusTimer = setTimeout(() => {
      const focusTarget = hasFooter ? confirmButtonRef.current : titleRef.current;
      const reactTag = focusTarget ? findNodeHandle(focusTarget) : null;
      if (reactTag) AccessibilityInfo.setAccessibilityFocus(reactTag);
    }, 100);

    return () => clearTimeout(focusTimer);
  }, [hasFooter, visible]);

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      {/* 带输入框时让卡片避开软键盘，保证输入框和 footer 按钮仍可见（iOS；Android 由系统调整窗口）。 */}
      <KeyboardAvoidingView
        behavior={shown.input && Platform.OS === 'ios' ? 'padding' : undefined}
        enabled={shown.input !== undefined}
        style={styles.backdrop}
      >
        <View
          accessibilityLabel={shown.accessibilityLabel ?? shown.title}
          accessibilityViewIsModal
          style={[
            styles.card,
            contentBehavior === 'scroll' ? styles.scrollableCard : styles.fitCard,
          ]}
        >
          <View
            style={[
              styles.header,
              shown.input && styles.headerWithInput,
              // 文字按钮 footer 没有内边距，正文区（无 children 时即 header）自己补 24 的下内边距。
              textFooter && !hasContent && styles.headerAboveTextFooter,
              // 既无正文滚动区也无 footer 时，没有其他区域提供下内边距，由 header 自己补齐。
              !hasContent && !hasFooter && (shown.showCloseButton
                ? styles.headerStandalone
                : styles.headerStandaloneWithoutClose),
            ]}
          >
            {/* 标题与正文是一组（间距 8）；有输入框时这一组与输入框的间距为 16（`27360:22499`）。 */}
            <View style={styles.titleGroup}>
              <Text accessibilityRole="header" ref={titleRef} style={styles.title}>{shown.title}</Text>
              {shown.description === undefined || shown.description === null ? null : (
                typeof shown.description === 'string'
                  ? <Text style={styles.description}>{shown.description}</Text>
                  : shown.description
              )}
            </View>
            {shown.input ? (
              <TextInput
                accessibilityLabel={shown.input.accessibilityLabel ?? shown.input.placeholder}
                cursorColor={colors.brand.default}
                onChangeText={shown.input.onChangeText}
                placeholder={shown.input.placeholder}
                placeholderTextColor={colors.text.placeholder}
                selectionColor={colors.brand.default}
                style={[styles.input, webFocusRingReset]}
                value={shown.input.value}
              />
            ) : null}
          </View>
          {shown.showCloseButton ? (
            <Pressable
              accessibilityLabel={`关闭${shown.title}`}
              accessibilityRole="button"
              hitSlop={3}
              onPress={onClose}
              style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
            >
              <CloseMIcon
                accessibilityElementsHidden
                color={colors.text.placeholder}
                height={22}
                importantForAccessibility="no-hide-descendants"
                width={22}
              />
            </Pressable>
          ) : null}
          {hasContent ? (
            <ScrollView
              contentContainerStyle={styles.content}
              onContentSizeChange={(_width, height) => setScrollContentHeight(height)}
              onLayout={({ nativeEvent }) => {
                const { height, y } = nativeEvent.layout;
                setScrollArea((previous) => (
                  previous.height === height && previous.top === y
                    ? previous
                    : { height, top: y }
                ));
              }}
              onScroll={({ nativeEvent }) => setScrollOffset(nativeEvent.contentOffset.y)}
              scrollEventThrottle={16}
              // 指示条由下面那条按 Figma 画的轨道承担，不再叠平台自带的滚动条。
              showsVerticalScrollIndicator={false}
              style={[styles.scrollArea, contentBehavior === 'scroll' && styles.fixedScrollArea]}
            >
              {shown.children}
            </ScrollView>
          ) : null}
          {/**
           * 正文滚动指示条，Figma 长内容变体 `27360:22420` 的 `scrollbar`。Figma 只给了
           * 静态示意，长度与位置在这里按实时滚动量等比计算；它是纯装饰，从无障碍树中隐藏
           * 并且不吃触摸事件（滚动仍由正文区本身承担）。
           */}
          {showScrollbar ? (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              pointerEvents="none"
              style={[styles.scrollbarThumb, { height: thumbHeight, top: thumbTop }]}
            />
          ) : null}
          {shown.footer && textFooter ? (
            <View>
              <Divider />
              <View style={styles.textFooter}>
                {footerButtons.map(({ action, role }, index) => (
                  <React.Fragment key={role}>
                    {index > 0 ? <Divider layout="vertical" length={TEXT_FOOTER_BUTTON_HEIGHT} /> : null}
                    <Pressable
                      accessibilityHint={action.accessibilityHint}
                      accessibilityRole="button"
                      onPress={action.onPress}
                      ref={role === 'confirm' ? confirmButtonRef : undefined}
                      style={({ pressed }) => [styles.textFooterButton, pressed && styles.textFooterButtonPressed]}
                    >
                      <Text
                        style={[
                          styles.footerButtonText,
                          role === 'confirm' ? styles.textConfirmButtonText : styles.textCancelButtonText,
                        ]}
                      >
                        {action.label}
                      </Text>
                    </Pressable>
                  </React.Fragment>
                ))}
              </View>
            </View>
          ) : shown.footer ? (
            <View style={[styles.footer, horizontalFooter && styles.footerHorizontal]}>
              {footerButtons.map(({ action, role }) => (
                <Pressable
                  accessibilityHint={action.accessibilityHint}
                  accessibilityRole="button"
                  key={role}
                  onPress={action.onPress}
                  ref={role === 'confirm' ? confirmButtonRef : undefined}
                  style={({ pressed }) => [
                    styles.footerButton,
                    role === 'confirm' ? styles.confirmButton : styles.cancelButton,
                    horizontalFooter && styles.footerButtonHorizontal,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.footerButtonText,
                      role === 'confirm' ? styles.confirmButtonText : styles.cancelButtonText,
                    ]}
                  >
                    {action.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const colors = colorThemes.light;
/**
 * Figma 输入框只定义了静置态，没有聚焦描边；网页端去掉浏览器默认的聚焦轮廓，
 * 让输入框与设计稿一致，聚焦由品牌色光标体现。
 */
const webFocusRingReset = Platform.OS === 'web'
  ? ({ outlineStyle: 'none' } as unknown as TextStyle)
  : undefined;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: colors.overlay.modal,
  },
  card: {
    width: '100%',
    maxWidth: 311,
    maxHeight: '86%',
    overflow: 'hidden',
    borderRadius: 12,
    backgroundColor: colors.background.container,
  },
  /**
   * `contentBehavior=fit` 的卡片贴合内容，上限取长内容变体节点 `27360:22420`
   * 自身的 `400`；超出后只滚动正文区。该上限覆盖了 `card` 的 `86%`，因此假定
   * 视口高度大于 `400`（最小的手机视口是 `568`）。
   */
  fitCard: {
    maxHeight: FIT_CARD_MAX_HEIGHT,
  },
  scrollableCard: {
    height: 540,
  },
  header: {
    gap: 8,
    alignItems: 'center',
    paddingTop: 24,
    paddingHorizontal: 24,
  },
  /**
   * 无正文滚动区、无 footer 的卡片（如远程呼梯的进程页 `19721:216005`）上下内边距
   * 对称，设计稿中为 `32/32`；带关闭按钮时沿用 header 的 `24` 顶部内边距。
   *
   * 这个 `32` 只属于上面这种「孤立卡片」。带 footer 的变体无论有没有关闭按钮，
   * 顶部内边距都是 `24`（无关闭按钮的变体见节点 `27360:22420`）。
   */
  headerStandalone: {
    paddingBottom: 24,
  },
  /** 标题与正文的间距 `8`；header 自身的 `gap` 只作用于这一组与输入框之间。 */
  titleGroup: {
    width: '100%',
    gap: 8,
    alignItems: 'center',
  },
  /** `input=true` 变体（`27360:22227` / `27360:22499`）：顶部内边距 `32`，标题（及正文）与输入框间距 `16`。 */
  headerWithInput: {
    gap: 16,
    paddingTop: 32,
  },
  input: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radiusTokens.medium,
    backgroundColor: colors.background.component,
    color: colors.text.primary,
    ...typographyTokens.title16Regular,
  },
  headerStandaloneWithoutClose: {
    paddingTop: 32,
    paddingBottom: 32,
  },
  title: {
    width: '100%',
    color: colors.text.primary,
    textAlign: 'center',
    ...typographyTokens.title18Semibold,
  },
  description: {
    width: '100%',
    color: colors.text.secondary,
    textAlign: 'center',
    ...typographyTokens.title16Regular,
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  scrollArea: {
    flexShrink: 1,
  },
  fixedScrollArea: {
    flex: 1,
  },
  /** Figma `27360:22420` 的 `scrollbar`：`4` 宽、圆角 `2`、距卡片右边缘 `16`。 */
  scrollbarThumb: {
    position: 'absolute',
    right: SCROLLBAR_RIGHT_INSET,
    width: SCROLLBAR_WIDTH,
    borderRadius: 2,
    backgroundColor: colors.border.componentBorder,
    opacity: SCROLLBAR_OPACITY,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  footer: {
    gap: 12,
    padding: 24,
    backgroundColor: colors.background.container,
  },
  /** `button-layout=horizontal`（节点 `27360:21894`）：同样的 `24` 内边距与 `12` 间距，改为横向。 */
  footerHorizontal: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  /** 横向排列时两个按钮等宽分配剩余宽度。 */
  footerButtonHorizontal: {
    minWidth: 0,
    flex: 1,
  },
  footerButton: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  confirmButton: {
    backgroundColor: colors.brand.default,
  },
  cancelButton: {
    backgroundColor: colors.brand.light,
  },
  footerButtonText: {
    textAlign: 'center',
    ...typographyTokens.title16Semibold,
  },
  confirmButtonText: {
    color: colors.text.white,
  },
  cancelButtonText: {
    color: colors.text.brand,
  },
  pressed: {
    opacity: 0.72,
  },
  headerAboveTextFooter: {
    paddingBottom: 24,
  },
  /** 顶部 0.5 分割线由上方的 `Divider` 提供（项目规则：分割线统一用 Divider，不用 border）。 */
  textFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textFooterButton: {
    minWidth: 0,
    flex: 1,
    height: TEXT_FOOTER_BUTTON_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: colors.background.container,
  },
  /** Figma 未定义文字按钮的按压态，沿用组件内其他按钮的透明度反馈。 */
  textFooterButtonPressed: {
    opacity: 0.72,
  },
  textCancelButtonText: {
    color: colors.text.primary,
  },
  textConfirmButtonText: {
    color: colors.text.brand,
  },
});
