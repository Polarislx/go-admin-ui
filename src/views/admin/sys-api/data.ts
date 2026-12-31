import type { SysApiVO } from '#/api/system/api';

import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

const methodOptions = ['GET', 'POST', 'PUT', 'DELETE'].map((method) => ({
  label: method,
  value: method,
}));

const typeOptions = [
  { label: 'SYS', value: 'SYS' },
  { label: 'BUS', value: 'BUS' },
];

export const searchFormSchema: VbenFormSchema[] = [
  {
    component: 'Input',
    fieldName: 'title',
    label: '接口名称',
    componentProps: { placeholder: '请输入接口名称', allowClear: true },
  },
  {
    component: 'Input',
    fieldName: 'path',
    label: '接口路径',
    componentProps: { placeholder: '请输入接口路径', allowClear: true },
  },
  {
    component: 'Select',
    fieldName: 'action',
    label: '请求方式',
    componentProps: {
      placeholder: '请选择请求方式',
      allowClear: true,
      options: methodOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'type',
    label: '接口类型',
    componentProps: {
      placeholder: '请选择接口类型',
      allowClear: true,
      options: typeOptions,
    },
  },
];

export const gridOptions: VxeTableGridOptions<SysApiVO> = {
  rowConfig: { keyField: 'id' },
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    {
      field: 'title',
      title: '接口名称',
      minWidth: 240,
      slots: { default: 'title' },
    },
    {
      field: 'path',
      title: '接口地址',
      minWidth: 280,
      slots: { default: 'path' },
    },
    { field: 'createdAt', title: '创建时间', minWidth: 160 },
    {
      field: 'action',
      title: '操作',
      width: 80,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
};

export const apiFormSchema: VbenFormSchema[] = [
  {
    component: 'Input',
    fieldName: 'handle',
    label: 'Handle',
    componentProps: { placeholder: '请输入 handle' },
    rules: z.string().min(1, '请输入 handle'),
  },
  {
    component: 'Input',
    fieldName: 'title',
    label: '接口名称',
    componentProps: { placeholder: '请输入接口名称' },
    rules: z.string().min(1, '请输入接口名称'),
  },
  {
    component: 'Select',
    fieldName: 'type',
    label: '接口类型',
    componentProps: {
      placeholder: '请选择接口类型',
      options: typeOptions,
    },
    rules: z.string().min(1, '请选择接口类型'),
  },
  {
    component: 'Select',
    fieldName: 'action',
    label: '请求方式',
    componentProps: {
      placeholder: '请选择请求方式',
      options: methodOptions,
    },
  },
  {
    component: 'Input',
    fieldName: 'path',
    label: '接口路径',
    componentProps: { disabled: true },
  },
];
