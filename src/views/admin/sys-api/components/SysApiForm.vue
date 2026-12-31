<script setup lang="ts">
import type { SysApiSaveReqVO, SysApiVO } from '#/api/system/api';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import { getSysApiApi, updateSysApiApi } from '#/api/system/api';
import { useVbenForm } from '#/adapter/form';

import { apiFormSchema } from '../data';

const emit = defineEmits<{ success: [] }>();

const [ApiForm, apiFormApi] = useVbenForm({
  showDefaultActions: false,
  schema: apiFormSchema,
});

const [ApiModal, apiModalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid, values } = await apiFormApi.validate();
    if (!valid || !values) return;

    apiModalApi.lock();
    try {
      await updateSysApiApi(values as SysApiSaveReqVO);
      message.success('修改成功');
      apiModalApi.close();
      emit('success');
    } catch {
      // 请求层已提示
    } finally {
      apiModalApi.unlock();
    }
  },
});

async function open(row: SysApiVO) {
  apiModalApi.setState({ title: '编辑接口' });
  apiModalApi.lock();
  try {
    const res = await getSysApiApi(String(row.id));
    apiFormApi.setValues(res);
    apiModalApi.open();
  } catch {
    // 请求层已提示
  } finally {
    apiModalApi.unlock();
  }
}

defineExpose({ open });
</script>

<template>
  <ApiModal>
    <ApiForm />
  </ApiModal>
</template>
