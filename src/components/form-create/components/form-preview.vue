<script setup lang="ts">
import { ref, watch } from 'vue';

import formCreate from '@form-create/antdv-next';

const props = withDefaults(
  defineProps<{
    conf?: string;
    fields?: string[];
  }>(),
  {
    conf: '{}',
    fields: () => [],
  },
);

const rule = ref<any[]>([]);
const option = ref<Record<string, any>>({});

watch(
  () => [props.conf, props.fields],
  () => {
    option.value = formCreate.parseJson(props.conf || '{}');
    rule.value = (props.fields || []).map((field) =>
      formCreate.parseJson(field),
    );
  },
  { deep: true, immediate: true },
);
</script>

<template>
  <form-create :rule="rule" :option="option" />
</template>
