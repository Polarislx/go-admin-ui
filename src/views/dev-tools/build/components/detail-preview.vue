<script setup lang="ts">
import type { FormDesignerVO } from '#/api/infra/form-designer';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { Descriptions, DescriptionsItem, Tag } from 'antdv-next';

import FormPreview from '#/components/form-create/components/form-preview.vue';

const current = ref<FormDesignerVO>();
const previewKey = ref(0);

const [Modal, modalApi] = useVbenModal({
  onCancel() {
    modalApi.close();
  },
});

function open(data: FormDesignerVO) {
  current.value = {
    ...data,
    fields: [...(data.fields || [])],
  };
  previewKey.value += 1;
  modalApi.open();
}

defineExpose({ open });
</script>

<template>
  <Modal class="w-[1100px]" title="表单详情" :footer="false">
    <Descriptions v-if="current" bordered :column="2" class="mb-4">
      <DescriptionsItem label="表单名称">
        {{ current.name }}
      </DescriptionsItem>
      <DescriptionsItem label="状态">
        <Tag :color="current.status === 0 ? 'success' : 'default'">
          {{ current.status === 0 ? '开启' : '禁用' }}
        </Tag>
      </DescriptionsItem>
      <DescriptionsItem label="备注" :span="2">
        {{ current.remark || '-' }}
      </DescriptionsItem>
    </Descriptions>
    <div v-if="current" class="max-h-[65vh] overflow-auto rounded border p-4">
      <FormPreview
        :key="previewKey"
        :conf="current.conf"
        :fields="current.fields"
      />
    </div>
  </Modal>
</template>
