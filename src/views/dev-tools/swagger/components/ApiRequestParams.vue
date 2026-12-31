<script setup lang="ts">
import type { ApiSchemaField as ApiSchemaFieldType } from '../openapi';

import { Form } from 'antdv-next';

import ApiSchemaField from './ApiSchemaField.vue';

defineProps<{
  fields: ApiSchemaFieldType[];
  values: Record<string, any>;
}>();
</script>

<template>
  <Form layout="vertical">
    <ApiSchemaField
      v-for="field in fields"
      :key="field.name"
      v-model="values[field.name]"
      :field="field"
    />
  </Form>
</template>
