/**
 * 仅开发预览用：把页面状态存进 `sessionStorage`，Metro 自动刷新（整页重载）后还原，
 * 这样改完代码仍停在刚才查看的页面和版本上，不用重新点一遍进去。
 *
 * 只在 `__DEV__` 且有 `sessionStorage` 的环境（网页开发预览）生效；
 * 发布构建的 `__DEV__` 为 false、原生端没有 `sessionStorage`，两者都是空操作。
 * 关闭标签页后 `sessionStorage` 即清空，新开标签页会回到 Demo 的起点。
 */
const enabled = () => __DEV__ && typeof sessionStorage !== 'undefined';

const storageKey = (key: string) => `mdv.dev.${key}`;

export function readDevState<T>(key: string, fallback: T): T {
  if (!enabled()) return fallback;
  try {
    const raw = sessionStorage.getItem(storageKey(key));
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeDevState(key: string, value: unknown): void {
  if (!enabled()) return;
  try {
    sessionStorage.setItem(storageKey(key), JSON.stringify(value));
  } catch {
    // 存储不可用时静默跳过，不影响页面。
  }
}
