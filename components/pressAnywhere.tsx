import React, { createContext, useContext, useEffect, useRef, type PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

type Listener = () => void;
type Subscribe = (listener: Listener) => () => void;

const PressAnywhereContext = createContext<Subscribe>(() => () => {});

/**
 * 在页面根部捕获每一次触摸开始（原生触摸与 Web 鼠标按下都走 RN 的 responder 系统），
 * 通知订阅者，但不抢占响应者，子组件的点击、滚动照常工作。
 * 用来实现「点空白处关闭」：订阅者先收到通知关闭自己，若这次点在它自己身上，
 * 它自己的处理随后会重新打开，两次状态更新在同一批里合并。
 */
export function PressAnywhereRoot({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const listeners = useRef(new Set<Listener>());
  const subscribe = useRef<Subscribe>((listener) => {
    listeners.current.add(listener);
    return () => listeners.current.delete(listener);
  }).current;
  return (
    <PressAnywhereContext.Provider value={subscribe}>
      <View
        onStartShouldSetResponderCapture={() => {
          listeners.current.forEach((listener) => listener());
          return false;
        }}
        style={style}
      >
        {children}
      </View>
    </PressAnywhereContext.Provider>
  );
}

/** 页面上任意位置开始触摸时调用 `listener`（需在 `PressAnywhereRoot` 内）。 */
export function usePressAnywhere(listener: Listener) {
  const subscribe = useContext(PressAnywhereContext);
  const latest = useRef(listener);
  latest.current = listener;
  useEffect(() => subscribe(() => latest.current()), [subscribe]);
}
