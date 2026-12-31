<script setup lang="ts">
import type { GenSyncColumnVO, GenSyncResultVO } from '#/api/infra/gen';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, Tag } from 'antdv-next';

const result = ref<GenSyncResultVO>({ added: [], changed: [], missing: [] });

const [SyncModal, syncModalApi] = useVbenModal({
  class: 'w-[720px]',
  showConfirmButton: false,
  cancelText: '关闭',
});

function syncItemLabel(item: GenSyncColumnVO) {
  if (typeof item === 'string') return item;
  const detail = ['changeType', 'message', 'reason']
    .map((key) => item[key])
    .find(
      (value) => typeof value === 'string' || typeof value === 'number',
    );
  return detail === undefined
    ? item.columnName
    : `${item.columnName}：${String(detail)}`;
}

function open(tableName: string, value: GenSyncResultVO) {
  result.value = {
    added: value.added ?? [],
    changed: value.changed ?? [],
    missing: value.missing ?? [],
  };
  syncModalApi.setState({ title: `同步结果 - ${tableName}` });
  syncModalApi.open();
}

defineExpose({ open });
</script>

<template>
  <SyncModal>
    <div class="max-h-[560px] space-y-4 overflow-y-auto p-1">
      <Alert
        message="新增字段"
        :description="`发现 ${result.added.length} 个数据库新增字段，已加入代码生成配置。`"
        type="success"
        show-icon
      />
      <div class="flex flex-wrap gap-1">
        <Tag v-for="item in result.added" :key="`added-${syncItemLabel(item)}`" color="green">
          {{ syncItemLabel(item) }}
        </Tag>
        <span v-if="!result.added.length" class="text-muted-foreground">无</span>
      </div>

      <Alert
        message="结构变化"
        :description="`发现 ${result.changed.length} 个字段结构变化，请核对类型、长度及必填配置。`"
        type="warning"
        show-icon
      />
      <div class="flex flex-wrap gap-1">
        <Tag v-for="item in result.changed" :key="`changed-${syncItemLabel(item)}`" color="orange">
          {{ syncItemLabel(item) }}
        </Tag>
        <span v-if="!result.changed.length" class="text-muted-foreground">无</span>
      </div>

      <Alert
        message="数据库缺失警告"
        :description="`发现 ${result.missing.length} 个配置字段在数据库中缺失。缺失字段仍保留在生成配置中，不会自动删除，请人工确认后处理。`"
        type="error"
        show-icon
      />
      <div class="flex flex-wrap gap-1">
        <Tag v-for="item in result.missing" :key="`missing-${syncItemLabel(item)}`" color="red">
          {{ syncItemLabel(item) }}
        </Tag>
        <span v-if="!result.missing.length" class="text-muted-foreground">无</span>
      </div>
    </div>
  </SyncModal>
</template>
