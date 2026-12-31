import type { DictOptionVO } from '#/api/system/dict';
import type { ComputedRef } from 'vue';

import { computed } from 'vue';

import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export function getLoginLogSearchFormOptions(
  sysCommonStatus: ComputedRef<DictOptionVO[]>,
): VbenFormProps {
  return {
    schema: [
      {
        component: 'Input',
        fieldName: 'username',
        label: '用户名',
        componentProps: { placeholder: '请输入用户名', allowClear: true },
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
      {
        component: 'Input',
        fieldName: 'ipaddr',
        label: 'IP 地址',
        componentProps: { placeholder: '请输入 IP 地址', allowClear: true },
      },
    ],
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  };
}

export const loginLogGridOptions: VxeTableGridOptions = {
  rowConfig: { keyField: 'id' },
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'username', title: '用户名', minWidth: 110 },
    { field: 'msg', title: '描述', minWidth: 120 },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_common_status' },
      },
    },
    {
      field: 'ipaddr',
      title: 'IP 地址',
      minWidth: 130,
      slots: { default: 'ipaddr' },
    },
    { field: 'loginTime', title: '登录时间', minWidth: 150 },
    {
      field: 'action',
      title: '操作',
      width: 90,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
};
