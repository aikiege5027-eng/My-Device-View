import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, Tag, colorThemes, typographyTokens } from '@kone/mobile-design-system';
import {
  deviceFilterGroups,
  toggleFilterOption,
  type DeviceFilterSelection,
} from './deviceFilter';
import { useMobileChromeInsets } from './mobileChrome';

const colors = colorThemes.light;
/** 抽屉宽度，取自 Figma `设备筛选`（`12709:13240`）。 */
const DRAWER_WIDTH = 280;
const ENTER_DURATION = 240;
const EXIT_DURATION = 180;

export type DeviceFilterDrawerProps = {
  /** 点「确定」时提交当前勾选。 */
  onConfirm: (selection: DeviceFilterSelection) => void;
  /** 遮罩点击、系统返回键触发；调用方负责把 `visible` 置为 false。 */
  onRequestClose: () => void;
  /** 已生效的筛选条件；每次打开抽屉都以它为起点。 */
  selection: DeviceFilterSelection;
  visible: boolean;
};

/**
 * 设备筛选抽屉：从页面左侧滑出，遮罩淡入，点遮罩或系统返回关闭。
 *
 * 设计系统目前没有侧边抽屉宿主，这里按 `BottomSheet` 的方式（`Modal` + 遮罩淡入 + 面板滑入）
 * 在页面侧实现。勾选只改本地草稿，点「确定」才提交；「重置」清空草稿但不关闭抽屉。
 */
export function DeviceFilterDrawer({ onConfirm, onRequestClose, selection, visible }: DeviceFilterDrawerProps) {
  const { bottomInset, isWebPreview, topInset } = useMobileChromeInsets();
  const progress = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [draft, setDraft] = useState<DeviceFilterSelection>(selection);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (visible) {
      setDraft(selection);
      setMounted(true);
      return;
    }
    if (reduceMotion) {
      progress.setValue(0);
      setMounted(false);
      return;
    }
    Animated.timing(progress, {
      duration: EXIT_DURATION,
      easing: Easing.in(Easing.cubic),
      toValue: 0,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setMounted(false);
    });
    // `selection` 只在打开时取一次，关闭动画期间不需要重跑。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, reduceMotion, visible]);

  useEffect(() => {
    if (!visible || !mounted) return;
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }
    Animated.timing(progress, {
      duration: ENTER_DURATION,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [mounted, progress, reduceMotion, visible]);

  if (!mounted) return null;

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-DRAWER_WIDTH, 0] });
  // 设计稿的抽屉从屏幕最顶端开始、盖住状态栏；原生端要让出系统安全区，Web 预览没有真实状态栏。
  const topPadding = isWebPreview ? 0 : topInset;
  const bottomPadding = isWebPreview ? 0 : bottomInset;

  return (
    <Modal animationType="none" onRequestClose={onRequestClose} statusBarTranslucent transparent visible>
      <View style={styles.root}>
        <Animated.View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={[styles.backdrop, { opacity: progress }]}
        />
        <Animated.View
          accessibilityViewIsModal
          style={[styles.drawer, { transform: [{ translateX }] }]}
          testID="device-filter-drawer"
        >
          <ScrollView
            contentContainerStyle={{ paddingTop: topPadding }}
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
          >
            <View style={styles.titleRow}>
              <Text accessibilityRole="header" style={styles.title}>设备筛选</Text>
            </View>
            <View style={styles.sections}>
              {deviceFilterGroups.map((group) => (
                <View key={group.id} style={styles.section}>
                  <Text style={styles.sectionTitle}>{group.title}</Text>
                  <View style={styles.options}>
                    {group.options.map((option) => {
                      const checked = draft[group.id]?.includes(option.id) ?? false;
                      return (
                        <Pressable
                          accessibilityLabel={`${group.title}：${option.label}`}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked }}
                          key={option.id}
                          onPress={() => setDraft((current) => toggleFilterOption(current, group.id, option.id))}
                          testID={`device-filter-${group.id}-${option.id}`}
                        >
                          <Tag
                            label={option.label}
                            size="large"
                            theme={checked ? 'primary' : 'default'}
                            variant="light"
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
          <View style={[styles.footer, { paddingBottom: 16 + bottomPadding }]}>
            <View style={styles.footerButton}>
              <Button block onPress={() => setDraft({})} theme="light">重置</Button>
            </View>
            <View style={styles.footerButton}>
              <Button block onPress={() => onConfirm(draft)} theme="primary">确定</Button>
            </View>
          </View>
        </Animated.View>
        {/* 抽屉右侧的遮罩区域；放在抽屉之后只是为了让它占满剩余宽度。 */}
        <Pressable
          accessibilityLabel="关闭设备筛选"
          accessibilityRole="button"
          onPress={onRequestClose}
          style={styles.dismissArea}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.overlay.modal },
  drawer: { width: DRAWER_WIDTH, backgroundColor: colors.background.container },
  dismissArea: { flex: 1 },
  scroll: { flex: 1 },
  titleRow: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 8 },
  title: { color: colors.text.primary, ...typographyTokens.title20Semibold },
  sections: { gap: 16, paddingHorizontal: 16, paddingTop: 16 },
  section: { gap: 12, paddingBottom: 16, borderBottomWidth: 0.5, borderBottomColor: colors.border.componentStroke },
  sectionTitle: { color: colors.text.primary, ...typographyTokens.title16Regular },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  footer: { flexDirection: 'row', gap: 16, padding: 16, backgroundColor: colors.background.container },
  footerButton: { flex: 1 },
});
