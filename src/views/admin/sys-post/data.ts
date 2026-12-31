import type { ComputedRef } from 'vue';

import type { DictOptionVO } from '#/api/system/dict';
import type { SysPostVO } from '#/api/system/post';

import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export function getSearchFormSchema(
  statusOptions: ComputedRef<DictOptionVO[]>,
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'postCode',
      label: '岗位编码',
      componentProps: {
        placeholder: '请输入岗位编码',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'postName',
      label: '岗位名称',
      componentProps: {
        placeholder: '请输入岗位名称',
        allowClear: true,
      },
    },
    {
      component: 'Select',
      fieldName: 'status',
      label: '状态',
      componentProps: {
        placeholder: '请选择状态',
        allowClear: true,
        options: statusOptions,
      },
    },
  ];
}

export const gridOptions: VxeTableGridOptions<SysPostVO> = {
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'postCode', title: '岗位编码', minWidth: 120 },
    { field: 'postName', title: '岗位名称', minWidth: 120 },
    { field: 'sort', title: '显示排序', width: 90 },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_common_status' },
      },
    },
    { field: 'createdAt', title: '创建时间', minWidth: 110 },
    {
      field: 'action',
      title: '操作',
      width: 160,
      fixed: 'right',
      slots: {
        default: 'action',
      },
    },
  ],
  toolbarConfig: {
    custom: true,
    refresh: true,
    zoom: true,
  },
  rowConfig: {
    keyField: 'postId',
  },
  checkboxConfig: {
    highlight: true,
  },
};

export function getPostFormSchema(
  statusOptions: ComputedRef<DictOptionVO[]>,
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'postName',
      label: '岗位名称',
      rules: z.string().min(1, '请输入岗位名称'),
    },
    {
      component: 'Input',
      fieldName: 'postCode',
      label: '岗位编码',
      rules: z.string().min(1, '请输入岗位编码'),
    },
    {
      component: 'InputNumber',
      fieldName: 'sort',
      label: '显示排序',
      defaultValue: 0,
      componentProps: {
        min: 0,
        style: 'width: 100%',
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'status',
      label: '岗位状态',
      defaultValue: '0',
      componentProps: {
        options: statusOptions,
        optionType: 'button',
        buttonStyle: 'solid',
      },
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: '备注',
      componentProps: {
        placeholder: '请输入备注',
      },
    },
  ];
}
