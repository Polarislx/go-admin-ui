import type { DictOptionVO } from '#/api/system/dict';
import type { ComputedRef } from 'vue';

import { computed } from 'vue';

import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export function getOperLogSearchFormOptions(
  sysCommonStatus: ComputedRef<DictOptionVO[]>,
): VbenFormProps {
  return {
    schema: [
      {
        component: 'Input',
        fieldName: 'operUrl',
        label: '请求地址',
        componentProps: { placeholder: '请输入请求地址', allowClear: true },
      },
      {
        component: 'Select',
        fieldName: 'status',
        label: '状态',
        componentProps: {
          placeholder: '请选择状态',
          allowClear: true,
          options: computed(() => sysCommonStatus.value),
        },
      },
    ],
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  };
}

export const operLogGridOptions: VxeTableGridOptions = {
  rowConfig: { keyField: 'id' },
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    {
      field: 'operUrl',
      title: '请求地址',
      minWidth: 220,
      slots: { default: 'operUrl' },
    },
    { field: 'operName', title: '操作人', minWidth: 130 },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_common_status' },
      },
    },
    { field: 'operTime', title: '操作时间', minWidth: 150 },
    {
      field: 'action',
      title: '操作',
      width: 90,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
};
