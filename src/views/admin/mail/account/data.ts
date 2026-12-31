import type { ComputedRef, Ref } from 'vue';

import type { SelectProps } from 'antdv-next';

import type { DictOptionVO } from '#/api/system/dict';
import type { MailAccountVO } from '#/api/system/mail';
import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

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
        fieldName: 'mail',
        label: '邮箱',
        componentProps: { placeholder: '请输入邮箱', allowClear: true },
      },
      {
        component: 'Input',
        fieldName: 'host',
        label: 'SMTP 主机',
        componentProps: { placeholder: '请输入 SMTP 主机', allowClear: true },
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

export const gridOptions: VxeTableGridOptions<MailAccountVO> = {
  rowConfig: { keyField: 'id' },
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'mail', title: '邮箱', minWidth: 190 },
    { field: 'username', title: 'SMTP 用户名', minWidth: 150 },
    {
      field: 'host',
      title: 'SMTP 服务',
      minWidth: 190,
      slots: { default: 'host' },
    },
    {
      field: 'sslEnable',
      title: '加密方式',
      width: 130,
      slots: { default: 'encryption' },
    },
    {
      field: 'hasPassword',
      title: '密码',
      width: 90,
      slots: { default: 'password' },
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
      width: 250,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
  toolbarConfig: { custom: true, refresh: true, zoom: true },
  checkboxConfig: { highlight: true },
};

export function createAccountFormOptions(isEdit: Ref<boolean>): VbenFormProps {
  return {
    wrapperClass: 'grid-cols-2',
    showDefaultActions: false,
    schema: [
      {
        component: 'Input',
        fieldName: 'mail',
        label: '邮箱',
        rules: z.string().min(1, '请输入邮箱').email('请输入正确的邮箱地址'),
        componentProps: { placeholder: '请输入发件邮箱' },
      },
      {
        component: 'Input',
        fieldName: 'username',
        label: 'SMTP 用户名',
        rules: z.string().min(1, '请输入 SMTP 用户名'),
        componentProps: { placeholder: '请输入 SMTP 用户名' },
      },
      {
        component: 'InputPassword',
        fieldName: 'password',
        label: 'SMTP 密码',
        help: '新增时必填；编辑时自动回填当前密码，可直接修改',
        componentProps: { placeholder: '请输入 SMTP 密码或授权码' },
        dependencies: {
          triggerFields: [],
          rules: () =>
            isEdit.value
              ? z.string().optional()
              : z.string().min(1, '请输入 SMTP 密码或授权码'),
        },
      },
      {
        component: 'Input',
        fieldName: 'host',
        label: 'SMTP 主机',
        rules: z.string().min(1, '请输入 SMTP 主机'),
        componentProps: { placeholder: '例如 smtp.example.com' },
      },
      {
        component: 'InputNumber',
        fieldName: 'port',
        label: 'SMTP 端口',
        defaultValue: 465,
        rules: z
          .number({ required_error: '请输入 SMTP 端口' })
          .int('端口必须为整数')
          .min(1, '端口不能小于 1')
          .max(65_535, '端口不能大于 65535'),
        componentProps: { min: 1, max: 65_535, style: 'width: 100%' },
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
        component: 'Switch',
        fieldName: 'sslEnable',
        label: 'SSL',
        defaultValue: false,
        help: 'SSL 与 STARTTLS 不可同时开启',
        dependencies: {
          triggerFields: ['starttlsEnable'],
          componentProps: (values) => ({
            disabled: values.starttlsEnable === true,
          }),
        },
      },
      {
        component: 'Switch',
        fieldName: 'starttlsEnable',
        label: 'STARTTLS',
        defaultValue: false,
        help: 'SSL 与 STARTTLS 不可同时开启',
        dependencies: {
          triggerFields: ['sslEnable'],
          componentProps: (values) => ({
            disabled: values.sslEnable === true,
          }),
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
  placeholder: '输入邮箱后回车，可输入多个',
  style: 'width: 100%',
} satisfies SelectProps & { style: string };
