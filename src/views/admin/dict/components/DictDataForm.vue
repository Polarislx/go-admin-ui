<script setup lang="ts">
import type {
  SysDictDataSaveReqVO,
  SysDictDataVO,
} from '#/api/system/dict';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { message } from 'antdv-next';

import {
  createDictDataApi,
  getDictDataApi,
  updateDictDataApi,
} from '#/api/system/dict';
import { useVbenForm } from '#/adapter/form';
import { clearDictCache, useDict } from '#/hooks/useDict';

import { getDataFormOptions } from '../data';

const emit = defineEmits<{ success: [] }>();

const { sys_common_status } = useDict('sys_common_status');

const [DataForm, dataFormApi] = useVbenForm(
  getDataFormOptions(sys_common_status),
);

const dataEdit = ref(false);
const dataEditId = ref<string>('');
const currentDictType = ref('');

const [DataModal, dataModalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid } = await dataFormApi.validate();
    if (!valid) return;

    const values = await dataFormApi.getValues();
    // 新增/编辑均以左侧当前选中类型为准，不允许关联到错误字典类型
    const dictType = currentDictType.value;
    if (!dictType) {
      message.warning('请先选择字典类型');
      return;
    }
    values.dictType = dictType;
    // 后端 status 为 int 型，RadioGroup 绑定值为 string，需转换
    if (
      values.status !== undefined &&
      values.status !== null &&
      values.status !== ''
    ) {
      values.status = Number(values.status);
    }
    // default 即不着色，归一化为空串避免冗余存储
    if (values.colorType === 'default') values.colorType = '';
    // 雪花 ID 精度保护：编辑时必须携带 dictCode
    if (dataEdit.value) values.dictCode = dataEditId.value;
    dataModalApi.lock();
    try {
      if (dataEdit.value) {
        await updateDictDataApi(values as SysDictDataSaveReqVO);
        message.success('修改成功');
      } else {
        await createDictDataApi(values as SysDictDataSaveReqVO);
        message.success('新增成功');
      }
      clearDictCache(dictType);
      dataModalApi.close();
      emit('success');
    } finally {
      dataModalApi.unlock();
    }
  },
});

async function open(dictType: string, row?: SysDictDataVO) {
  dataEdit.value = !!row;
  dataEditId.value = row?.dictCode ?? '';
  currentDictType.value = dictType;
  if (row) {
    dataModalApi.setState({ title: '修改字典数据' });
    dataModalApi.open();
    const res = await getDictDataApi(row.dictCode!);
    // 旧数据无颜色类型，归一化为 default 便于表单展示
    if (!res.colorType) res.colorType = 'default';
    // 后端 status 为 int，RadioGroup 选项值为 string，需转换后单选才能回显
    dataFormApi.setValues({ ...res, status: String(res.status ?? '') });
    return;
  }
  dataFormApi.resetForm();
  // 自动携带当前字典类型编码，状态默认启用
  dataFormApi.setValues({ dictType, status: '0' });
  dataModalApi.setState({ title: '新增字典数据' });
  dataModalApi.open();
}

defineExpose({ open });
</script>

<template>
  <DataModal>
    <DataForm />
  </DataModal>
</template>
