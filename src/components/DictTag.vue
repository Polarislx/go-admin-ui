<script setup lang="ts">
import { computed } from 'vue';

import { Tag } from 'antdv-next';

import { dictLabel, dictTagColor, useDict } from '#/hooks/useDict';

defineOptions({ name: 'DictTag' });

const props = defineProps<{
  type: string;
  value: boolean | null | number | string | undefined;
}>();

const dict = useDict(props.type);
const options = computed(() => dict[props.type]?.value ?? []);
const matchedOptions = computed(() =>
  options.value.filter(
    (option) => String(option.value) === String(props.value),
  ),
);
const label = computed(() =>
  dictLabel(
    matchedOptions.value,
    matchedOptions.value[0]?.value ?? props.value,
  ),
);
const color = computed(() => {
  const option = matchedOptions.value[0];
  return dictTagColor(option?.colorType, option?.cssClass);
});
</script>

<template>
  <Tag :color="color">{{ label }}</Tag>
</template>
