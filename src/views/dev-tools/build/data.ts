import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export const formDesignerSearchFormOptions: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'name',
      label: '表单名称',
      componentProps: {
        allowClear: true,
        placeholder: '请输入表单名称',
      },
    },
  ],
  showCollapseButton: false,
  submitOnChange: false,
  submitOnEnter: true,
};

export const formDesignerGridOptions: VxeTableGridOptions = {
  rowConfig: { keyField: 'formId' },
  showOverflow: true,
  columns: [
    { field: 'formId', title: '表单编号', width: 190, fixed: 'left' },
    { field: 'name', title: '表单名称', minWidth: 180 },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_common_status' },
      },
    },
    { field: 'remark', title: '备注', minWidth: 220, showOverflow: true },
    { field: 'createTime', title: '创建时间', width: 180 },
    {
      field: 'action',
      title: '操作',
      width: 300,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
  height: 'auto',
  pagerConfig: {},
  toolbarConfig: {
    custom: true,
    export: false,
    refresh: { code: 'query' },
    search: true,
    zoom: true,
  },
};

export const formDesignerMetaFormOptions: VbenFormProps = {
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
  commonConfig: { labelWidth: 90 },
  schema: [
    {
      component: 'Input',
      fieldName: 'name',
      label: '表单名称',
      componentProps: {
        allowClear: true,
        maxlength: 100,
        placeholder: '请输入表单名称',
      },
      rules: z.string().min(1, '请输入表单名称'),
    },
    {
      component: 'RadioGroup',
      fieldName: 'status',
      label: '状态',
      defaultValue: 0,
      componentProps: {
        options: [
          { label: '开启', value: 0 },
          { label: '禁用', value: 1 },
        ],
      },
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: '备注',
      formItemClass: 'col-span-2',
      componentProps: {
        rows: 4,
        maxlength: 500,
        showCount: true,
        placeholder: '请输入备注',
      },
    },
  ],
};
