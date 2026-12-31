import type { ComputedRef } from 'vue';

import type { InputProps, SelectProps } from 'antdv-next';

import type { DictOptionVO } from '#/api/system/dict';
import type { MailTemplateVO } from '#/api/system/mail';
import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

interface AccountOption {
  label: string;
  value: string;
}

const statusOptions = [
  { label: '正常', value: 0 },
  { label: '停用', value: 1 },
];

export function getSearchFormOptions(
  statusDictOptions: ComputedRef<DictOptionVO[]>,
): VbenFormProps {
  return {
    schema: [
      {
        component: 'Input',
        fieldName: 'name',
        label: '模板名称',
        componentProps: { placeholder: '请输入模板名称', allowClear: true },
      },
      {
        component: 'Input',
        fieldName: 'code',
        label: '模板编码',
        componentProps: { placeholder: '请输入模板编码', allowClear: true },
      },
      {
        component: 'Select',
        fieldName: 'status',
        label: '状态',
        componentProps: {
          placeholder: '请选择状态',
          allowClear: true,
          options: statusDictOptions,
        },
      },
    ],
    wrapperClass: 'grid-cols-4',
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  };
}

export const gridOptions: VxeTableGridOptions<MailTemplateVO> = {
  rowConfig: { keyField: 'id' },
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'name', title: '模板名称', minWidth: 150 },
    { field: 'code', title: '模板编码', minWidth: 150 },
    { field: 'accountMail', title: '发件账号', minWidth: 180 },
    { field: 'title', title: '邮件标题', minWidth: 180 },
    {
      field: 'params',
      title: '模板变量',
      minWidth: 160,
      slots: { default: 'params' },
    },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_common_status' },
      },
    },
    { field: 'updateTime', title: '更新时间', minWidth: 160 },
    {
      field: 'action',
      title: '操作',
      width: 330,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
  toolbarConfig: { custom: true, refresh: true, zoom: true },
  checkboxConfig: { highlight: true },
};

export function createTemplateFormOptions(
  accountOptions: ComputedRef<AccountOption[]>,
): VbenFormProps {
  return {
    wrapperClass: 'grid-cols-2',
    showDefaultActions: false,
    schema: [
      {
        component: 'Input',
        fieldName: 'name',
        label: '模板名称',
        rules: z.string().min(1, '请输入模板名称'),
        componentProps: { placeholder: '请输入模板名称', allowClear: true },
      },
      {
        component: 'Input',
        fieldName: 'code',
        label: '模板编码',
        rules: z
          .string()
          .min(1, '请输入模板编码')
          .regex(/^\w+$/, '模板编码只能包含字母、数字、下划线'),
        componentProps: { placeholder: '请输入模板编码', allowClear: true },
      },
      {
        component: 'Select',
        fieldName: 'accountId',
        label: '发件账号',
        rules: z.string().min(1, '请选择发件账号'),
        componentProps: {
          placeholder: '请选择发件账号',
          options: accountOptions,
          showSearch: true,
          optionFilterProp: 'label',
        },
      },
      {
        component: 'Input',
        fieldName: 'nickname',
        label: '发件人昵称',
        help: '收件人看到的发件名称，例如“系统通知”；留空则仅显示发件邮箱',
        componentProps: { placeholder: '例如：系统通知', allowClear: true },
      },
      {
        component: 'Input',
        fieldName: 'title',
        label: '邮件标题',
        formItemClass: 'col-span-2',
        rules: z.string().min(1, '请输入邮件标题'),
        componentProps: {
          placeholder: '请输入邮件标题，可包含 {name} 变量',
          allowClear: true,
        },
      },
      {
        component: 'RadioGroup',
        fieldName: 'status',
        label: '状态',
        defaultValue: 2,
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
        formItemClass: 'col-span-2',
        componentProps: {
          placeholder: '请输入备注',
          rows: 3,
          maxlength: 500,
          showCount: true,
        },
      },
    ],
  };
}

export const testRecipientSelectProps = {
  mode: 'tags',
  options: [],
  open: false,
  tokenSeparators: [',', ';', ' '],
  style: 'width: 100%',
} satisfies SelectProps & { style: string };

export const paramInputProps = {
  allowClear: true,
} satisfies InputProps;
