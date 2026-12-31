<script setup lang="ts">
import type {
  SysDictTypeSaveReqVO,
  SysDictTypeVO,
} from '#/api/system/dict';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { message } from 'antdv-next';

import {
  createDictTypeApi,
  getDictTypeApi,
  updateDictTypeApi,
} from '#/api/system/dict';
import { useVbenForm } from '#/adapter/form';
import { clearDictCache, useDict } from '#/hooks/useDict';

import { getTypeFormOptions } from '../data';

const emit = defineEmits<{ success: [] }>();

const { sys_common_status } = useDict('sys_common_status');

const [TypeForm, typeFormApi] = useVbenForm(
  getTypeFormOptions(sys_common_status),
);

const typeEdit = ref(false);
const typeEditId = ref<string>('');

const [TypeModal, typeModalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid } = await typeFormApi.validate();
    if (!valid) return;

    const values = await typeFormApi.getValues();
    // 后端 status 为 int 型，RadioGroup 绑定值为 string，需转换
    if (
      values.status !== undefined &&
      values.status !== null &&
      values.status !== ''
    ) {
      values.status = Number(values.status);
    }
    // 雪花 ID 精度保护：编辑时必须携带 id
    if (typeEdit.value) values.id = typeEditId.value;
    typeModalApi.lock();
    try {
      if (typeEdit.value) {
        await updateDictTypeApi(values as SysDictTypeSaveReqVO);
        message.success('修改成功');
      } else {
        await createDictTypeApi(values as SysDictTypeSaveReqVO);
        message.success('新增成功');
      }
      clearDictCache();
      typeModalApi.close();
      emit('success');
    } finally {
      typeModalApi.unlock();
    }
  },
});

async function open(row?: SysDictTypeVO) {
  typeEdit.value = !!row;
  typeEditId.value = row?.id ?? '';
  if (row) {
    typeModalApi.setState({ title: '修改字典类型' });
    typeModalApi.open();
    const res = await getDictTypeApi(row.id!);
    // 后端 status 为 int，RadioGroup 选项值为 string，需转换后单选才能回显
    typeFormApi.setValues({ ...res, status: String(res.status ?? '') });
    return;
  }
  typeFormApi.resetForm();
  // 新增默认启用
  typeFormApi.setValues({ status: '0' });
  typeModalApi.setState({ title: '新增字典类型' });
  typeModalApi.open();
}

defineExpose({ open });
</script>

<template>
  <TypeModal>
    <TypeForm />
  </TypeModal>
</template>
