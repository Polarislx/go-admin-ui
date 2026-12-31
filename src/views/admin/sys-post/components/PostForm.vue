<script setup lang="ts">
import type { SysPostSaveReqVO, SysPostVO } from '#/api/system/post';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import { createPostApi, getPostApi, updatePostApi } from '#/api/system/post';
import { useVbenForm } from '#/adapter/form';
import { useDict } from '#/hooks/useDict';

import { getPostFormSchema } from '../data';

const emit = defineEmits<{ success: [] }>();

const { sys_common_status } = useDict('sys_common_status');

const [Form, formApi] = useVbenForm({
  schema: getPostFormSchema(computed(() => sys_common_status.value)),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid } = await formApi.validate();
    if (!valid) return;

    const values = await formApi.getValues();
    // 后端 status 为 int 型，RadioGroup 绑定值为 string，需转换
    if (values.status !== undefined && values.status !== null && values.status !== '') {
      values.status = Number(values.status);
    }
    // 雪花 ID 精度保护：编辑时必须携带 postId
    if (isEdit.value) values.postId = editId.value;
    modalApi.lock();
    try {
      if (isEdit.value) {
        await updatePostApi(values as SysPostSaveReqVO);
        message.success('修改成功');
      } else {
        await createPostApi(values as SysPostSaveReqVO);
        message.success('新增成功');
      }
      modalApi.close();
      emit('success');
    } finally {
      modalApi.unlock();
    }
  },
});

const isEdit = ref(false);
const editId = ref<string>('');

async function open(row?: SysPostVO) {
  if (!row) {
    isEdit.value = false;
    editId.value = '';
    formApi.resetForm();
    // 新增默认启用
    formApi.setValues({ status: '0' });
    modalApi.setState({ title: '新增岗位' });
    modalApi.open();
    return;
  }

  isEdit.value = true;
  editId.value = row.postId ?? '';
  modalApi.setState({ title: '修改岗位' });
  modalApi.open();
  const res = await getPostApi(row.postId!);
  // 后端 status 为 int，RadioGroup 选项值为 string，需转换后单选才能回显
  formApi.setValues({ ...res, status: String(res.status ?? '') });
}

defineExpose({ open });
</script>

<template>
  <Modal>
    <Form />
  </Modal>
</template>
