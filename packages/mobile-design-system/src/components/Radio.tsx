import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colorThemes, componentTokens, typographyTokens } from '../designTokens';

const colors = colorThemes.light;
const tokens = componentTokens.radio;

/** RN Web 在 Pressable 的状态里额外给出 `hovered`；原生端没有悬停，恒为 `false`。 */
type InteractionState = PressableStateCallbackType & { hovered?: boolean };

// ---------------------------------------------------------------------------
// Radio 单选 / Radio-Group 单选组
// ---------------------------------------------------------------------------

export type RadioProps = {
  /** 覆盖默认取自 `label` 的可访问名称。 */
  accessibilityLabel?: string;
  checked: boolean;
  disabled?: boolean;
  label: string;
  /** 点击未选中的单选项时调用；已选中或禁用时不调用。 */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * 单选项（Figma China Design System for web · `Radio 单选`，`43606:305593`）：
 * 16 的圆圈 + 8 间距 + `Body 14/Regular` 文案。状态：未选、悬停（仅 Web）、选中、未选禁用、选中禁用。
 */
export function Radio({ accessibilityLabel, checked, disabled = false, label, onPress, style, testID }: RadioProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="radio"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => {
        if (!checked) onPress?.();
      }}
      style={[styles.radio, style]}
      testID={testID}
    >
      {(state) => (
        <>
          <RadioUnit checked={checked} disabled={disabled} hovered={(state as InteractionState).hovered === true} />
          <Text style={[styles.radioLabel, { color: disabled ? colors.text.disabled : colors.text.primary }]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

/** Figma `item/unit/radio`（`43606:305577`）。 */
function RadioUnit({ checked, disabled, hovered }: { checked: boolean; disabled: boolean; hovered: boolean }) {
  const size = tokens.unitSize;
  const center = size / 2;
  const ring = disabled ? colors.border.componentBorder : checked || hovered ? colors.brand.default : colors.border.componentBorder;
  const fill = disabled ? colors.background.component : colors.background.container;
  const dot = checked ? (disabled ? colors.text.placeholder : colors.brand.default) : null;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
      <Svg height={size} viewBox={`0 0 ${size} ${size}`} width={size}>
        <Circle
          cx={center}
          cy={center}
          fill={fill}
          r={center - tokens.unitStrokeWidth / 2}
          stroke={ring}
          strokeWidth={tokens.unitStrokeWidth}
        />
        {dot ? <Circle cx={center} cy={center} fill={dot} r={tokens.unitDotRadius} /> : null}
      </Svg>
    </View>
  );
}

export type RadioOption<Value extends string | number = string> = {
  accessibilityLabel?: string;
  disabled?: boolean;
  /** 稳定标识，不得使用数组下标或显示文案兼作标识。 */
  id: string;
  label: string;
  testID?: string;
  value: Value;
};

export type RadioGroupProps<Value extends string | number = string> = {
  accessibilityLabel?: string;
  /** 整组禁用。 */
  disabled?: boolean;
  onChange: (value: Value) => void;
  options: readonly RadioOption<Value>[];
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** 受控选中值；`null` 表示都未选。 */
  value: Value | null;
};

/** 单选组（Figma `Radio-Group 单选组`，`43606:305609`）：横向排列、间距 16，放不下时换行。 */
export function RadioGroup<Value extends string | number = string>({
  accessibilityLabel,
  disabled = false,
  onChange,
  options,
  style,
  testID,
  value,
}: RadioGroupProps<Value>) {
  return (
    <View accessibilityLabel={accessibilityLabel} accessibilityRole="radiogroup" style={[styles.group, style]} testID={testID}>
      {options.map((option) => (
        <Radio
          accessibilityLabel={option.accessibilityLabel}
          checked={option.value === value}
          disabled={disabled || option.disabled === true}
          key={option.id}
          label={option.label}
          onPress={() => onChange(option.value)}
          testID={option.testID}
        />
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// radioButton-Group 单选按钮组
// ---------------------------------------------------------------------------

/** Figma `variants`：`outline` 描边、`defaultFilled` 默认填充、`primaryFilled` 品牌填充。 */
export type RadioButtonVariant = 'outline' | 'defaultFilled' | 'primaryFilled';
export type RadioButtonSize = 'small' | 'medium' | 'large';

export type RadioButtonGroupProps<Value extends string | number = string> = {
  accessibilityLabel?: string;
  /** 整组禁用。 */
  disabled?: boolean;
  onChange: (value: Value) => void;
  options: readonly RadioOption<Value>[];
  size?: RadioButtonSize;
  /** 外框样式。组件默认撑满父容器宽度，各项等分（Figma 各项 `flex:1`）。 */
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** 受控选中值；`null` 表示都未选。 */
  value: Value | null;
  variant?: RadioButtonVariant;
};

const typographyBySize: Record<RadioButtonSize, TextStyle> = {
  small: typographyTokens.footer12Regular,
  medium: typographyTokens.body14Regular,
  large: typographyTokens.title16Regular,
};

/**
 * 单选按钮组（Figma `radioButton-Group 单选按钮组`，`43606:304883`；单项 `.master/radioGroup` `43606:304792`）。
 *
 * 填充型（`defaultFilled` / `primaryFilled`）是灰底外框里的一排等分按钮，选中项分别为白底 / 品牌色底；
 * 描边型（`outline`）是相连的一排描边按钮，选中项四边品牌色描边，其余项只画靠近选中项一侧的竖边。
 * 悬停态只在 Web 生效。
 */
export function RadioButtonGroup<Value extends string | number = string>({
  accessibilityLabel,
  disabled = false,
  onChange,
  options,
  size = 'medium',
  style,
  testID,
  value,
  variant = 'defaultFilled',
}: RadioButtonGroupProps<Value>) {
  const selectedIndex = options.findIndex((option) => option.value === value);
  const filled = variant !== 'outline';
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="radiogroup"
      style={[styles.buttonGroup, filled && styles.buttonGroupFilled, style]}
      testID={testID}
    >
      {options.map((option, index) => {
        const selected = index === selectedIndex;
        const itemDisabled = disabled || option.disabled === true;
        return (
          <Pressable
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled: itemDisabled }}
            disabled={itemDisabled}
            key={option.id}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            style={[
              styles.buttonItem,
              filled
                ? buttonFilledStyle(size, variant, selected, itemDisabled)
                : buttonOutlineStyle(size, index, options.length, selectedIndex, itemDisabled),
            ]}
            testID={option.testID}
          >
            {(state) => (
              <Text
                numberOfLines={1}
                style={[
                  typographyBySize[size],
                  styles.buttonLabel,
                  {
                    color: buttonTextColor(
                      variant,
                      selected,
                      itemDisabled,
                      (state as InteractionState).hovered === true,
                    ),
                  },
                ]}
              >
                {option.label}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

function buttonFilledStyle(
  size: RadioButtonSize,
  variant: RadioButtonVariant,
  selected: boolean,
  disabled: boolean,
): ViewStyle {
  const metrics = tokens.button.size[size];
  const backgroundColor = !selected
    ? colors.border.componentStroke
    : variant === 'primaryFilled'
      ? disabled
        ? colors.brand.disabled
        : colors.brand.default
      : colors.background.container;
  return {
    paddingHorizontal: metrics.paddingHorizontal,
    paddingVertical: metrics.filledPaddingVertical,
    borderRadius: tokens.button.filledItemRadius,
    backgroundColor,
  };
}

function buttonOutlineStyle(
  size: RadioButtonSize,
  index: number,
  count: number,
  selectedIndex: number,
  disabled: boolean,
): ViewStyle {
  const metrics = tokens.button.size[size];
  const width = tokens.button.outlineBorderWidth;
  const selected = index === selectedIndex;
  const first = index === 0;
  const last = index === count - 1;
  // 选中项画四边；选中项左边的项画左边框，右边的项画右边框，相邻两项之间因此只有一条竖线。
  // 没有选中项时都按「选中项左边」处理，最后一项补上右边框把外框封口。
  const left = selected || selectedIndex === -1 || index < selectedIndex;
  const right = selected || index > selectedIndex || (selectedIndex === -1 && last);
  const borderColor = selected
    ? disabled
      ? colors.brand.disabled
      : colors.brand.default
    : colors.border.componentBorder;
  return {
    paddingHorizontal: metrics.paddingHorizontal,
    // Figma 描边画在内侧，RN 的边框占盒子尺寸，上下内边距减去边框让总高度与稿一致。
    paddingVertical: metrics.outlinePaddingVertical - width,
    borderTopWidth: width,
    borderBottomWidth: width,
    borderLeftWidth: left ? width : 0,
    borderRightWidth: right ? width : 0,
    borderColor,
    borderTopLeftRadius: first ? tokens.button.outlineEndRadius : 0,
    borderBottomLeftRadius: first ? tokens.button.outlineEndRadius : 0,
    borderTopRightRadius: last ? tokens.button.outlineEndRadius : 0,
    borderBottomRightRadius: last ? tokens.button.outlineEndRadius : 0,
    backgroundColor: colors.background.container,
  };
}

function buttonTextColor(variant: RadioButtonVariant, selected: boolean, disabled: boolean, hovered: boolean) {
  if (variant === 'outline') {
    if (selected) return disabled ? colors.brand.disabled : colors.brand.default;
    if (disabled) return colors.text.disabled;
    return hovered ? colors.brand.default : colors.text.secondary;
  }
  if (disabled) return colors.text.disabled;
  if (selected) return variant === 'primaryFilled' ? colors.text.white : colors.text.primary;
  return hovered ? colors.text.primary : colors.text.secondary;
}

const styles = StyleSheet.create({
  radio: { flexDirection: 'row', alignItems: 'center', gap: tokens.labelGap },
  radioLabel: { ...typographyTokens.body14Regular },
  group: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: tokens.groupGap, rowGap: tokens.labelGap },
  buttonGroup: { flexDirection: 'row', alignItems: 'stretch' },
  buttonGroupFilled: {
    gap: tokens.button.filledGroupGap,
    padding: tokens.button.filledGroupPadding,
    borderRadius: tokens.button.filledGroupRadius,
    backgroundColor: colors.border.componentStroke,
  },
  /**
   * 稿中各项 `flex:1` 等分；稿里文案等长，所以等分与「按内容宽度再分剩余空间」结果一致。
   * 这里用后者（`flexBasis: auto` + `flexGrow: 1`），文案长短不一时长文案不会先被截断。
   */
  buttonItem: { minWidth: 0, flexGrow: 1, flexShrink: 1, flexBasis: 'auto', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  buttonLabel: { textAlign: 'center' },
});
