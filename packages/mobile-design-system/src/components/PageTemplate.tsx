import React, { type PropsWithChildren } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colorThemes } from '../designTokens';
import { Button } from './Button';
import { NavBar } from './NavBar';

export type PageAction = {
  accessibilityHint?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  id: string;
  label: string;
  onPress: () => void;
};

export type PageFooterActions =
  | { actions: readonly [PageAction, PageAction]; variant: 'dualSecondary' }
  | { primary: PageAction; secondary: PageAction; variant: 'secondaryPrimary' }
  | { primary: PageAction; variant: 'singlePrimary' }
  | { secondary: PageAction; variant: 'singleSecondary' };

export type PageTemplateProps = PropsWithChildren<{
  backAccessibilityHint?: string;
  backAccessibilityLabel: string;
  /**
   * 底部操作区。省略时不渲染操作区，内容区直接延伸到底部安全区，
   * 用于整页没有可执行操作的状态（如数据全部加载失败，见 docs/page-template.md）。
   */
  footer?: PageFooterActions;
  onBack: () => void;
  title: string;
  titleRef?: React.Ref<Text>;
}>;

type FooterItem = {
  action: PageAction;
  theme: 'light' | 'primary';
};

function getFooterItems(footer: PageFooterActions): readonly FooterItem[] {
  switch (footer.variant) {
    case 'dualSecondary':
      return footer.actions.map((action) => ({ action, theme: 'light' }));
    case 'secondaryPrimary':
      return [
        { action: footer.secondary, theme: 'light' },
        { action: footer.primary, theme: 'primary' },
      ];
    case 'singlePrimary':
      return [{ action: footer.primary, theme: 'primary' }];
    case 'singleSecondary':
      return [{ action: footer.secondary, theme: 'light' }];
  }
}

/**
 * Shared mobile page shell defined by the Page Template Figma node.
 * Business pages provide content and one of the four supported footer variants,
 * or omit `footer` for a page state without bottom actions.
 */
export function PageTemplate({
  backAccessibilityHint,
  backAccessibilityLabel,
  children,
  footer,
  onBack,
  title,
  titleRef,
}: PageTemplateProps) {
  const footerItems = footer ? getFooterItems(footer) : null;

  return (
    // 无操作区时不留白色底条：底部安全区改由内容区承担，背景与内容一致。
    <SafeAreaView edges={footerItems ? ['top', 'bottom'] : ['top']} style={styles.safeArea}>
      <StatusBar backgroundColor={colors.background.container} barStyle="dark-content" />
      <NavBar
        backAccessibilityHint={backAccessibilityHint}
        backAccessibilityLabel={backAccessibilityLabel}
        onBack={onBack}
        title={title}
        titleRef={titleRef}
      />
      {footerItems ? (
        <View style={styles.content}>{children}</View>
      ) : (
        <SafeAreaView edges={['bottom']} style={styles.content}>{children}</SafeAreaView>
      )}

      {footerItems ? (
        <View style={styles.footer}>
          <View style={styles.footerActions}>
            {footerItems.map(({ action, theme }) => (
              <View key={action.id} style={styles.actionSlot}>
                <Button
                  accessibilityHint={action.accessibilityHint}
                  accessibilityLabel={action.accessibilityLabel}
                  block
                  disabled={action.disabled}
                  onPress={action.onPress}
                  shape="round"
                  size="medium"
                  theme={theme}
                  variant="base"
                >
                  {action.label}
                </Button>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const colors = colorThemes.light;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.container,
  },
  content: {
    minHeight: 0,
    flex: 1,
    backgroundColor: colors.background.page,
  },
  footer: {
    backgroundColor: colors.background.container,
  },
  footerActions: {
    minHeight: 68,
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  actionSlot: {
    minWidth: 0,
    flex: 1,
  },
});
