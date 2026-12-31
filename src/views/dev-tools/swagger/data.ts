import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

export const groupOptions = ref<{ label: string; value: string }[]>([]);

export const methodOptions = [
  'GET',
  'POST',
  'PUT',
  'DELETE',
  'PATCH',
  'OPTIONS',
  'HEAD',
].map((value) => ({ label: value, value }));

export const methodColors: Record<string, string> = {
  DELETE: 'red',
  GET: 'blue',
  HEAD: 'default',
  OPTIONS: 'purple',
  PATCH: 'cyan',
  POST: 'green',
  PUT: 'orange',
};

export const searchFormSchema: VbenFormProps['schema'] = [
  {
    component: 'Input',
    componentProps: {
      allowClear: true,
      placeholder: '接口名称、地址、Handler 或描述',
    },
    fieldName: 'keyword',
    label: '关键字',
  },
  {
    component: 'Select',
    componentProps: () => ({
      allowClear: true,
      options: groupOptions.value,
      placeholder: '全部分组',
      showSearch: true,
    }),
    fieldName: 'group',
    label: '接口分组',
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      options: methodOptions,
      placeholder: '全部方式',
    },
    fieldName: 'method',
    label: '请求方式',
  },
];

export const gridOptions: VxeGridProps = {
  columns: [
    { type: 'seq', width: 55 },
    {
      field: 'name',
      minWidth: 180,
      slots: { default: 'name' },
      title: '接口名称',
    },
    {
      field: 'method',
      slots: { default: 'method' },
      title: '请求方式',
      width: 105,
    },
    {
      field: 'path',
      minWidth: 270,
      slots: { default: 'path' },
      title: '请求地址',
    },
    { field: 'group', minWidth: 120, title: '接口分组' },
    {
      field: 'description',
      minWidth: 220,
      showOverflow: 'tooltip',
      title: '接口描述',
    },
    {
      field: 'actions',
      fixed: 'right',
      slots: { default: 'action' },
      title: '操作',
      width: 90,
    },
  ],
  height: 'auto',
  pagerConfig: { enabled: true },
  proxyConfig: {
    response: { list: 'list', result: 'list', total: 'count' },
  },
  rowConfig: { keyField: 'key' },
  toolbarConfig: {
    custom: true,
    refresh: false,
    slots: { buttons: 'toolbar-actions' },
  },
};
