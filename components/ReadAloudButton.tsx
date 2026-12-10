import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, PixelRatio, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colorThemes, radiusTokens } from '@kone/mobile-design-system';

type ReadAloudButtonProps = {
  /** 要朗读的完整文本。内容变化时会停止当前朗读。 */
  text: string;
};

/** 网页端用浏览器自带的 Web Speech API 朗读；原生端暂未接入语音引擎，只切换按钮状态。 */
function getSpeechSynthesis(): SpeechSynthesis | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  return window.speechSynthesis;
}

const colors = colorThemes.light;
const BUTTON_SIZE = 28;
const ICON_SIZE = 20;

/**
 * Figma Icon: sound（Design Token China，节点 615:1726），未朗读时显示，静止不动。
 * 路径与 Figma 原始 SVG 一致：喇叭主体 + 右侧两条竖线。
 */
const SOUND_PATHS = [
  'M9.71968 2.05085C9.89122 2.13475 10 2.30904 10 2.5V13C10 13.191 9.89122 13.3653 9.71968 13.4492C9.54813 13.5331 9.34377 13.5119 9.19303 13.3947L5.39095 10.4375H2.9375C2.68886 10.4375 2.4504 10.3387 2.27459 10.1629C2.09877 9.9871 2 9.74864 2 9.5V6C2 5.75136 2.09877 5.51291 2.27459 5.33709C2.4504 5.16128 2.68886 5.0625 2.9375 5.0625H5.39095L9.19303 2.10533C9.34377 1.98809 9.54813 1.96694 9.71968 2.05085ZM9 3.52232L5.86947 5.95718C5.7817 6.02544 5.67369 6.0625 5.5625 6.0625H3V9.4375H5.5625C5.67369 9.4375 5.7817 9.47456 5.86947 9.54283L9 11.9777V3.52232Z',
  'M12 6V10H11V6H12Z',
  'M14 11V5H13V11H14Z',
] as const;

function SoundIcon() {
  return (
    <Svg height={ICON_SIZE} viewBox="0 0 16 16" width={ICON_SIZE}>
      {SOUND_PATHS.map((d) => <Path d={d} fill={colors.brand.default} key={d} />)}
    </Svg>
  );
}

/**
 * 朗读中的图标：四条竖线上下波动（声波 / 均衡器样式）。
 * 图标库（Design Token China Icon `2371:26`）里没有声波类图标，这里按 `ICON_SIZE` 图标框在代码里绘制：
 * 竖线与 sound 图标的竖线同粗、圆头，整体水平居中；每条线以自身中心上下伸缩，最高不超出图标框。
 * 四条线的幅度与节奏各不相同，看起来是随声音起伏，而不是整齐划一地跳。
 */
/**
 * 与 sound 图标里的竖线同粗：原图 16 单位里宽 1，按 `ICON_SIZE` 显示（20 时为 1.25）。
 * 宽度、间距和每条线的位置都对齐到整数物理像素：1.125 这样的小数宽度落在半个像素上时，
 * 浏览器会把线抗锯齿糊到两个像素里，四条线看起来就粗细不一。
 */
const WAVE_BAR_WIDTH = Math.max(1 / PixelRatio.get(), PixelRatio.roundToNearestPixel(ICON_SIZE / 16));
/** 间距与最高长度随图标框等比放大（原为 18 框里的 2.5 / 14）。 */
const WAVE_BAR_GAP = PixelRatio.roundToNearestPixel((2.5 * ICON_SIZE) / 18);
const WAVE_BAR_COUNT = 4;
/** 四条线整体在图标框里水平居中，起点同样取整到物理像素。 */
const WAVE_START_X = PixelRatio.roundToNearestPixel(
  (ICON_SIZE - (WAVE_BAR_COUNT * WAVE_BAR_WIDTH + (WAVE_BAR_COUNT - 1) * WAVE_BAR_GAP)) / 2,
);
/** 竖线最高约 15.6（20 框），在图标框里垂直居中。 */
const WAVE_BAR_MAX_HEIGHT = (14 * ICON_SIZE) / 18;
const WAVE_TOP = (ICON_SIZE - WAVE_BAR_MAX_HEIGHT) / 2;
const WAVE_BARS = [
  { min: 0.3, max: 0.7, duration: 360, delay: 0 },
  { min: 0.45, max: 1, duration: 300, delay: 120 },
  { min: 0.35, max: 0.85, duration: 420, delay: 60 },
  { min: 0.25, max: 0.6, duration: 340, delay: 180 },
] as const;

function useWaveScale(bar: (typeof WAVE_BARS)[number]) {
  const scale = useRef(new Animated.Value(bar.min)).current;
  useEffect(() => {
    const timing = (toValue: number) => Animated.timing(scale, {
      duration: bar.duration,
      easing: Easing.inOut(Easing.quad),
      toValue,
      useNativeDriver: Platform.OS !== 'web',
    });
    const loop = Animated.loop(Animated.sequence([timing(bar.max), timing(bar.min)]));
    const delayTimer = setTimeout(() => loop.start(), bar.delay);
    return () => {
      clearTimeout(delayTimer);
      loop.stop();
    };
  }, [bar, scale]);
  return scale;
}

function WaveIcon() {
  // 四条线固定为四组动画（Hook 调用次数不变）。
  const scales = [
    useWaveScale(WAVE_BARS[0]),
    useWaveScale(WAVE_BARS[1]),
    useWaveScale(WAVE_BARS[2]),
    useWaveScale(WAVE_BARS[3]),
  ];
  return (
    <View style={styles.wave}>
      {scales.map((scale, index) => (
        <Animated.View
          // 四条线的顺序固定，用位置作 key 即可。
          key={index}
          style={[
            styles.waveBar,
            {
              left: PixelRatio.roundToNearestPixel(WAVE_START_X + index * (WAVE_BAR_WIDTH + WAVE_BAR_GAP)),
              transform: [{ scaleY: scale }],
            },
          ]}
        />
      ))}
    </View>
  );
}

/**
 * 加载中的图标：Figma Icon `poweroff2`（Design Token China，节点 612:1693），八条沿半径放射的短线。
 * 原图是一整条路径，这里按原坐标拆成八条（顺序为从右上角起顺时针），形状不变，颜色改为品牌色。
 * 每条线的不透明度沿圆周递增，最后一条（正上方）最实，前面的依次变淡，形成拖尾；
 * 整个图标顺时针慢速旋转，最实的那条在前、淡的在后，看起来像沿圆周缓冲。
 */
const LOADING_SPOKES = [
  'M10.0875 6.01875C10.1906 6.12188 10.3203 6.17656 10.4344 6.17656C10.5188 6.17656 10.5953 6.14844 10.6531 6.09062L12.5438 4.20156C12.6812 4.06406 12.6484 3.81406 12.4703 3.63438L12.2484 3.4125C12.0703 3.23437 11.8203 3.20156 11.6812 3.33906L9.79219 5.22656C9.65469 5.36406 9.68438 5.61406 9.86563 5.79375L10.0875 6.01875Z',
  'M13.9 7.30937H11.2266C11.0313 7.30937 10.875 7.50937 10.875 7.7625V8.07656C10.875 8.32969 11.0281 8.52969 11.2266 8.52969H13.8969C14.0922 8.52969 14.2484 8.32969 14.2484 8.07656V7.7625C14.2484 7.50781 14.0953 7.30937 13.9 7.30937Z',
  'M10.7703 9.79375C10.7141 9.7375 10.6359 9.70781 10.55 9.70781C10.4313 9.70781 10.3047 9.76562 10.2031 9.86719L9.98125 10.0891C9.80312 10.2672 9.77031 10.5172 9.91094 10.6562L11.8 12.5453C11.8578 12.6031 11.9359 12.6313 12.0188 12.6313C12.1344 12.6313 12.2625 12.5781 12.3656 12.4734L12.5875 12.2516C12.7656 12.0734 12.7984 11.8234 12.6609 11.6844L10.7703 9.79375Z',
  'M8.23906 10.8797H7.925C7.67188 10.8797 7.47188 11.0328 7.47188 11.2281V13.8984C7.47188 14.0938 7.66875 14.25 7.925 14.25H8.23906C8.49219 14.25 8.69219 14.0969 8.69219 13.8984V11.2281C8.69063 11.0328 8.49219 10.8797 8.23906 10.8797Z',
  'M5.90938 9.98125C5.73125 9.80312 5.48125 9.77187 5.34219 9.90781L3.45156 11.7969C3.31406 11.9344 3.34688 12.1844 3.525 12.3641L3.74688 12.5859C3.82344 12.6625 3.91562 12.7141 4.00937 12.7359C4.0375 12.7422 4.06719 12.7453 4.09375 12.7453C4.17969 12.7453 4.25625 12.7141 4.31406 12.6594L6.20312 10.7719C6.25937 10.7156 6.29062 10.6375 6.29062 10.5531C6.29062 10.4344 6.23281 10.3078 6.13125 10.2063L5.90938 9.98125Z',
  'M5.12187 8.24063V7.92656C5.12187 7.67344 4.96875 7.47344 4.77031 7.47344H2.1C1.90469 7.47344 1.75156 7.67344 1.75156 7.92656V8.24063C1.75156 8.49375 1.90469 8.69375 2.1 8.69375H4.77031C4.96719 8.69063 5.12187 8.49375 5.12187 8.24063Z',
  'M5.22656 6.20625L3.34063 4.31875C3.2 4.17969 3.23281 3.92969 3.41094 3.75156L3.63281 3.52969C3.8125 3.34844 4.0625 3.31875 4.2 3.45625L6.08594 5.34531C6.22656 5.48438 6.19375 5.73438 6.01562 5.9125L5.79375 6.13438C5.69219 6.23594 5.56563 6.29375 5.44688 6.29375C5.35313 6.29062 5.28281 6.2625 5.22656 6.20625Z',
  'M8.075 5.12031V5.12187C8.32813 5.12187 8.52813 4.96875 8.52813 4.77344V2.10156C8.52813 1.90625 8.33125 1.75 8.075 1.75H7.76094C7.50781 1.75 7.30781 1.90313 7.30781 2.10156V4.77187C7.30781 4.96719 7.50469 5.12031 7.76094 5.12031H8.075Z',
] as const;
/** 最淡的一条线的不透明度；最实的一条为 1，中间等差递增。 */
const LOADING_MIN_OPACITY = 0.15;
/** 旋转一圈的时长（800 → 1600 → 2400，按用户要求两次放慢）。 */
const LOADING_SPIN_MS = 2400;

function LoadingIcon() {
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(rotation, {
      duration: LOADING_SPIN_MS,
      easing: Easing.linear,
      toValue: 1,
      useNativeDriver: Platform.OS !== 'web',
    }));
    loop.start();
    return () => loop.stop();
  }, [rotation]);
  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Svg height={ICON_SIZE} viewBox="0 0 16 16" width={ICON_SIZE}>
        {LOADING_SPOKES.map((d, index) => (
          <Path
            d={d}
            fill={colors.brand.default}
            fillOpacity={LOADING_MIN_OPACITY + ((1 - LOADING_MIN_OPACITY) * index) / (LOADING_SPOKES.length - 1)}
            key={d}
          />
        ))}
      </Svg>
    </Animated.View>
  );
}

/**
 * 点击后先显示加载态，至少停留这么久才进入朗读态，避免一闪而过看不清；
 * 网页端还要等浏览器真正开始发声（`onstart`），两者都满足才切换。
 */
const LOADING_MIN_MS = 300;
/**
 * 加载态最长停留时间：部分浏览器开始发声很慢，或者不触发 `onstart`，
 * 超过这个时间就直接进入朗读态，不让用户一直等着加载图标。
 */
const LOADING_MAX_MS = 1500;

/**
 * 选中文语音，优先本机语音（`localService`，如 macOS 的「婷婷」）：
 * Chrome 的在线语音（如「Google 普通话」）要先联网加载，点击后要等一两秒才开始发声。
 * 浏览器还没加载出语音列表时返回 null，交给 `lang` 自动匹配。
 */
function pickChineseVoice(synth: SpeechSynthesis) {
  const voices = synth.getVoices();
  const isMainland = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase().startsWith('zh-cn');
  const isChinese = (voice: SpeechSynthesisVoice) => voice.lang.toLowerCase().startsWith('zh');
  return voices.find((voice) => voice.localService && isMainland(voice))
    ?? voices.find((voice) => voice.localService && isChinese(voice))
    ?? voices.find(isMainland)
    ?? voices.find(isChinese)
    ?? null;
}

type ReadAloudStatus = 'idle' | 'loading' | 'reading';

/**
 * AI 分析结果卡片底部操作行里的语音朗读开关：只有图标的圆形按钮。
 * 样式取自 My Device View 的圆形图标按钮（Figma `17081:7963`，赞/踩按钮）：
 * 28×28 圆形、`brand.light` 底、品牌色图标；图标按用户要求放大为 20×20（参考稿为 18）。
 * 点击后先显示旋转的加载图标：至少 `LOADING_MIN_MS`，网页端同时等到真正开始发声，最多 `LOADING_MAX_MS`，
 * 然后进入朗读：底色与颜色不变，图标换成上下波动的四条竖线。
 * 加载或朗读中再点一下即停止，换回 sound 图标；朗读自然结束或出错时也会换回。
 */
export function ReadAloudButton({ text }: ReadAloudButtonProps) {
  const [status, setStatus] = useState<ReadAloudStatus>('idle');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const loadingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearLoadingTimer = () => {
    if (loadingTimer.current) clearTimeout(loadingTimer.current);
    loadingTimer.current = null;
  };

  const stop = () => {
    clearLoadingTimer();
    utteranceRef.current = null;
    getSpeechSynthesis()?.cancel();
    setStatus('idle');
  };

  const start = () => {
    clearLoadingTimer();
    setStatus('loading');
    const synth = getSpeechSynthesis();
    let minElapsed = false;
    // 原生端没有语音引擎，视为立即「开始发声」。
    let speechStarted = !synth;
    const enterReading = () => {
      if (minElapsed && speechStarted) {
        clearLoadingTimer();
        setStatus('reading');
      }
    };
    loadingTimer.current = setTimeout(() => {
      minElapsed = true;
      enterReading();
      if (speechStarted) return;
      // 还没开始发声：最多再等到 LOADING_MAX_MS，之后直接进入朗读态。
      loadingTimer.current = setTimeout(() => {
        loadingTimer.current = null;
        speechStarted = true;
        enterReading();
      }, LOADING_MAX_MS - LOADING_MIN_MS);
    }, LOADING_MIN_MS);
    if (!synth) return;

    // Chrome 里 cancel() 后立刻 speak() 会明显推迟开始发声，只有确实在朗读时才取消。
    if (synth.speaking || synth.pending) synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    const voice = pickChineseVoice(synth);
    if (voice) utterance.voice = voice;
    // 只处理当前这一次朗读的事件；被 stop/cancel 替换掉的旧朗读不再改状态。
    const isCurrent = () => utteranceRef.current === utterance;
    utterance.onstart = () => {
      if (!isCurrent()) return;
      speechStarted = true;
      enterReading();
    };
    const finish = () => {
      if (!isCurrent()) return;
      clearLoadingTimer();
      utteranceRef.current = null;
      setStatus('idle');
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    utteranceRef.current = utterance;
    synth.speak(utterance);
  };

  // Chrome 的语音列表是异步加载的，第一次调用 getVoices() 才开始加载；
  // 卡片出现时先触发一次，等用户点击时本机中文语音已在列表里，不会退回到加载慢的在线语音。
  useEffect(() => {
    const synth = getSpeechSynthesis();
    if (!synth) return undefined;
    const warmUp = () => synth.getVoices();
    warmUp();
    synth.addEventListener('voiceschanged', warmUp);
    return () => synth.removeEventListener('voiceschanged', warmUp);
  }, []);

  // 朗读内容变化（如远程呼梯后 AI 分析更新）或卡片卸载时停止朗读。
  useEffect(() => stop, [text]);

  const busy = status !== 'idle';
  return (
    <Pressable
      accessibilityHint={busy ? '停止朗读' : '朗读 AI 分析结果'}
      accessibilityLabel={status === 'loading' ? '正在准备朗读' : status === 'reading' ? '朗读中' : '语音朗读'}
      accessibilityRole="button"
      accessibilityState={{ busy: status === 'loading', selected: busy }}
      hitSlop={8}
      // 加载中再点一下等同于停止：取消这次朗读、回到默认。
      onPress={busy ? stop : start}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {status === 'loading' ? <LoadingIcon /> : status === 'reading' ? <WaveIcon /> : <SoundIcon />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  /** 放在 AI 分析结果卡片底部的操作行里，与「准确 / 不准确」按钮同尺寸。 */
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radiusTokens.circle,
    backgroundColor: colors.brand.light,
  },
  wave: { width: ICON_SIZE, height: ICON_SIZE },
  /** 以自身中心缩放（RN 默认 transform 原点在中心），因此上下同时伸缩。 */
  waveBar: {
    position: 'absolute',
    top: WAVE_TOP,
    width: WAVE_BAR_WIDTH,
    height: WAVE_BAR_MAX_HEIGHT,
    borderRadius: WAVE_BAR_WIDTH / 2,
    backgroundColor: colors.brand.default,
  },
  pressed: { opacity: 0.72 },
});
