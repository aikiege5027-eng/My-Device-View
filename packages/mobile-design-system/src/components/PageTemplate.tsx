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
  footer: PageFooterActions;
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
 * Business pages provide content and one of the four supported footer variants.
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
  const footerItems = getFooterItems(footer);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <StatusBar backgroundColor={colors.background.container} barStyle="dark-content" />
      <NavBar
        backAccessibilityHint={backAccessibilityHint}
        backAccessibilityLabel={backAccessibilityLabel}
        onBack={onBack}
        title={title}
        titleRef={titleRef}
      />
      <View style={styles.content}>{children}</View>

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
