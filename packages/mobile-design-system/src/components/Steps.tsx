import React, { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colorThemes, typographyTokens } from '../designTokens';

export type StepStatus = 'default' | 'process' | 'finish' | 'error';

export type StepItem = {
  /** 受控自定义内容区（Figma「Customize content」），渲染在描述下方，例如进度条。 */
  content?: ReactNode;
  description?: string;
  errorDescription?: string;
  id: string;
  meta?: string;
  status: StepStatus;
  title: string;
};

export type StepsProps = {
  accessibilityLabel: string;
  items: readonly StepItem[];
  layout: 'vertical';
  readOnly: true;
  theme: 'dot';
};

const statusLabels: Record<StepStatus, string> = {
  default: '未开始',
  process: '进行中',
  finish: '已完成',
  error: '错误',
};

/**
 * Figma Read-only Steps: vertical layout with dot markers（组件集 `27226:25158`，
 * item `27226:25032`）。finish = 品牌色空心点 + 品牌色连线；process = 品牌色实心点 +
 * 品牌色 Semibold 标题，后续连线为 `component-border`；default = `component-border`
 * 空心点 + placeholder 标题。
 */
export function Steps({ accessibilityLabel, items }: StepsProps) {
  return (
    <View accessibilityLabel={accessibilityLabel} style={styles.list}>
      {items.map((item, index) => {
        const last = index === items.length - 1;
        const isError = item.status === 'error';
        const readableError = item.errorDescription ?? item.description ?? '';
        const isProcess = item.status === 'process';
        const isDefault = item.status === 'default';

        return (
          <View
            accessible
            accessibilityLabel={[`第 ${index + 1} 步，共 ${items.length} 步`, item.title, item.meta, statusLabels[item.status], isError ? readableError : item.description].filter(Boolean).join('，')}
            key={item.id}
            style={styles.item}
          >
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.markerColumn}>
              <View style={styles.markerSlot}>
                <View style={[styles.marker, isProcess && styles.processMarker, isDefault && styles.defaultMarker, isError && styles.errorMarker]} />
              </View>
              {!last && <View style={[styles.connector, (isProcess || isDefault) && styles.pendingConnector, isError && styles.errorConnector]} />}
            </View>
            <View style={[styles.content, !last && styles.contentWithConnector]}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, isProcess && styles.processTitle, isDefault && styles.defaultTitle, isError && styles.errorTitle]}>{item.title}</Text>
                {item.meta ? <Text style={styles.meta}>{item.meta}</Text> : null}
              </View>
              {item.description ? <Text style={styles.description}>{item.description}</Text> : null}
              {item.content}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    gap: 4,
  },
  item: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 16,
  },
  markerColumn: {
    width: 8,
    alignItems: 'center',
    gap: 4,
  },
  markerSlot: {
    height: 22,
    paddingVertical: 7,
  },
  marker: {
    width: 8,
    height: 8,
    borderWidth: 1,
    borderColor: colorThemes.light.brand.default,
    borderRadius: 999,
  },
  /** Figma `.master/unit/stepper` theme=dot, status=process：品牌色实心圆点。 */
  processMarker: {
    backgroundColor: colorThemes.light.brand.default,
  },
  /** status=default：`component-border` 描边空心圆点。 */
  defaultMarker: {
    borderColor: colorThemes.light.border.componentBorder,
  },
  errorMarker: {
    borderColor: colorThemes.light.error.default,
  },
  connector: {
    flex: 1,
    minHeight: 16,
    width: 1,
    backgroundColor: colorThemes.light.brand.default,
  },
  /** process / default 项之后的连接线尚未走到，使用 `component-border`。 */
  pendingConnector: {
    backgroundColor: colorThemes.light.border.componentBorder,
  },
  errorConnector: {
    backgroundColor: colorThemes.light.error.default,
  },
  content: {
    minWidth: 0,
    flex: 1,
    gap: 4,
  },
  contentWithConnector: {
    paddingBottom: 16,
  },
  titleRow: {
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    minWidth: 0,
    flex: 1,
    color: colorThemes.light.text.primary,
    ...typographyTokens.body14Regular,
  },
  processTitle: {
    color: colorThemes.light.brand.default,
    ...typographyTokens.body14Semibold,
  },
  defaultTitle: {
    color: colorThemes.light.text.placeholder,
  },
  errorTitle: {
    color: colorThemes.light.error.default,
  },
  meta: {
    color: colorThemes.light.text.placeholder,
    ...typographyTokens.footer12Regular,
  },
  description: {
    width: '100%',
    color: colorThemes.light.text.placeholder,
    ...typographyTokens.footer12Regular,
  },
});
