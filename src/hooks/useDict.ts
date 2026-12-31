import { computed, ref } from 'vue';
import type { ComputedRef } from 'vue';

import { getDictDataListBatchApi } from '#/api/system/dict';
import type { DictOptionVO } from '#/api/system/dict';

/**
 * 字典选项 Hook，按类型缓存并共享
 *
 *   const { sys_normal_disable } = useDict('sys_normal_disable')
 *
 * 返回值为 ComputedRef<DictOptionVO[]>，模板中直接绑定即可。
 * 模块级缓存：同一类型只请求一次，失败自动清除缓存允许重试。
 * 同一 tick 内首次请求的多个类型会合并为一次 list-batch 调用。
 */
const cache = new Map<string, Promise<DictOptionVO[]>>();

/** 等待批量请求发出的类型及其订阅者 */
let pending = new Map<string, Array<(list: DictOptionVO[]) => void>>();
let scheduled = false;

function scheduleBatch(): void {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => {
    scheduled = false;
    flushBatch();
  });
}

function flushBatch(): void {
  if (pending.size === 0) return;
  const waiters = pending;
  pending = new Map();
  const types = [...waiters.keys()];

  getDictDataListBatchApi(types)
    .then((result) => {
      for (const type of types) {
        const list = result?.[type] ?? [];
        for (const resolve of waiters.get(type) ?? []) resolve(list);
      }
    })
    .catch((error) => {
      // 失败不缓存，允许后续重试
      for (const type of types) {
        cache.delete(type);
        for (const resolve of waiters.get(type) ?? []) resolve([]);
      }
      console.error(`useDict: failed to load [${types.join(', ')}]`, error);
    });
}

function fetchDict(type: string): Promise<DictOptionVO[]> {
  const cached = cache.get(type);
  if (cached) return cached;

  const request = new Promise<DictOptionVO[]>((resolve) => {
    const entry = pending.get(type);
    if (entry) entry.push(resolve);
    else pending.set(type, [resolve]);
    scheduleBatch();
  });

  cache.set(type, request);
  return request;
}

export function useDict<T extends string>(
  ...types: T[]
): Record<T, ComputedRef<DictOptionVO[]>> {
  const result = {} as Record<T, ComputedRef<DictOptionVO[]>>;

  for (const type of types) {
    const fetched = ref<DictOptionVO[]>([]);
    void fetchDict(type).then((list) => {
      fetched.value = list;
    });

    result[type] = computed(() => fetched.value);
  }

  return result;
}

/** 根据值查找字典标签 */
export function dictLabel(options: DictOptionVO[], value: unknown): string {
  if (value === undefined || value === null) return '';
  const hit = options.find((option) => option.value == value);
  return hit ? hit.label : String(value);
}

const colorTypeMap: Record<string, string> = {
  primary: '#409eff',
  success: '#67c23a',
  info: '#909399',
  warning: '#e6a23c',
  danger: '#f56c6c',
};

/** 从 cssClass 中提取合法的十六进制颜色 */
export function dictColor(cssClass?: string): string | undefined {
  const color = cssClass?.trim();
  return color && /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)
    ? color
    : undefined;
}

/** 字典标签颜色：cssClass 自定义颜色优先 */
export function dictTagColor(
  colorType?: string,
  cssClass?: string,
): string | undefined {
  const customColor = dictColor(cssClass);
  if (customColor) return customColor;
  if (!colorType || colorType === 'default') return undefined;
  return colorTypeMap[colorType];
}

/** 清除字典缓存（字典管理页面操作后调用） */
export function clearDictCache(type?: string): void {
  if (type) cache.delete(type);
  else cache.clear();
}
