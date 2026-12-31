<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    allowfullscreen?: boolean;
    frameborder?: number | string;
    height?: string;
    loading?: 'eager' | 'lazy';
    modelValue?: string;
    sandbox?: string;
    url?: string;
    value?: string;
    width?: string;
  }>(),
  {
    allowfullscreen: true,
    frameborder: 0,
    height: '500px',
    loading: 'lazy',
    modelValue: '',
    sandbox: '',
    url: '',
    value: '',
    width: '100%',
  },
);

const iframeSrc = computed(() => {
  const source = props.url || props.value || props.modelValue;
  if (!source) return '';
  try {
    const url = new URL(source);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
});
</script>

<template>
  <div class="w-full">
    <iframe
      v-if="iframeSrc"
      :allowfullscreen="allowfullscreen"
      class="block border-0"
      :frameborder="frameborder"
      :height="height"
      :loading="loading"
      :sandbox="sandbox || undefined"
      :src="iframeSrc"
      :width="width"
    />
    <div
      v-else
      class="flex h-32 items-center justify-center rounded border border-dashed text-gray-400"
    >
      {{ url || value || modelValue ? '请输入有效的 http(s) 链接' : '网页 iframe' }}
    </div>
  </div>
</template>
