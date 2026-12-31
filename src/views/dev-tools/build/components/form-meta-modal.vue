<script setup lang="ts">
import type { FormDesignerSaveReqVO } from '#/api/infra/form-designer';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';

import { formDesignerMetaFormOptions } from '../data';

type SaveHandler = (values: FormDesignerSaveReqVO) => Promise<void>;

const saveHandler = ref<SaveHandler>();
const [Form, formApi] = useVbenForm(formDesignerMetaFormOptions);
const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const values = await formApi.validateAndSubmitForm();
    if (!values || !saveHandler.value) return;
    modalApi.lock();
    try {
      await saveHandler.value(values as FormDesignerSaveReqVO);
      modalApi.close();
    } finally {
      modalApi.unlock();
    }
  },
  onCancel() {
    modalApi.close();
  },
});

function open(
  values: FormDesignerSaveReqVO,
  onSave: SaveHandler,
) {
  saveHandler.value = onSave;
  formApi.setValues({
    name: values.name,
    status: values.status,
    remark: values.remark || '',
  });
  modalApi.open();
}

defineExpose({ open });
</script>

<template>
  <Modal title="表单信息" class="w-[680px]">
    <Form />
  </Modal>
</template>
