import type { DictOptionVO } from '#/api/system/dict';
import type { SysRoleVO } from '#/api/system/role';

import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export function getSearchFormSchema(
  statusOptions: DictOptionVO[],
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'roleName',
      label: '角色名称',
      componentProps: { placeholder: '请输入角色名称', allowClear: true },
    },
    {
      component: 'Input',
      fieldName: 'roleKey',
      label: '权限字符',
      componentProps: { placeholder: '请输入权限字符', allowClear: true },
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
    {
      component: 'RangePicker',
      fieldName: 'createdAtRange',
      label: '创建时间',
      componentProps: {
        valueFormat: 'YYYY-MM-DD',
        allowClear: true,
        style: 'width: 100%',
      },
    },
  ];
}

export const gridOptions: VxeTableGridOptions<SysRoleVO> = {
  rowConfig: { keyField: 'roleId' },
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'roleName', title: '角色名称', minWidth: 140 },
    { field: 'roleKey', title: '权限字符', minWidth: 140 },
    { field: 'roleSort', title: '显示顺序', width: 90 },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_normal_disable' },
      },
    },
    { field: 'createdAt', title: '创建时间', minWidth: 160 },
    {
      field: 'action',
      title: '操作',
      width: 340,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
};

export function getRoleFormSchema(
  isRoleKeyDisabled: () => boolean,
  getStatusOptions: () => DictOptionVO[],
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'roleName',
      label: '角色名称',
      componentProps: { placeholder: '请输入角色名称', allowClear: true },
      rules: z.string().min(1, '请输入角色名称'),
    },
    {
      component: 'Input',
      fieldName: 'roleKey',
      label: '权限字符',
      dependencies: {
        triggerFields: [],
        componentProps: () => ({
          placeholder: '请输入权限字符（字母、数字、下划线）',
          disabled: isRoleKeyDisabled(),
        }),
      },
      rules: z
        .string()
        .min(1, '请输入权限字符')
        .regex(/^\w+$/, '权限字符只能包含字母、数字、下划线'),
    },
    {
      component: 'InputNumber',
      fieldName: 'roleSort',
      label: '显示顺序',
      componentProps: { min: 0, style: 'width: 100%' },
      defaultValue: 0,
      rules: z.number().min(0, '请输入显示顺序'),
    },
    {
      component: 'RadioGroup',
      fieldName: 'status',
      label: '状态',
      componentProps: () => ({
        options: getStatusOptions(),
        buttonStyle: 'solid',
        optionType: 'button',
      }),
      defaultValue: '0',
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: '备注',
      componentProps: { placeholder: '请输入备注' },
    },
  ];
}

const dataScopeOptions = [
  { value: '1', label: '全部数据权限' },
  { value: '2', label: '指定部门数据权限' },
  { value: '3', label: '本部门数据权限' },
  { value: '4', label: '本部门及以下数据权限' },
  { value: '5', label: '仅本人数据权限' },
];

export const treeFieldNames = {
  title: 'label',
  key: 'id',
  children: 'children',
};

export function getRoleDataScopeFormSchema(
  onDataScopeChange: (value: string) => void,
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'roleName',
      label: '角色名称',
      componentProps: { disabled: true },
    },
    {
      component: 'Input',
      fieldName: 'roleKey',
      label: '权限字符',
      componentProps: { disabled: true },
    },
    {
      component: 'Select',
      fieldName: 'dataScope',
      label: '权限范围',
      componentProps: {
        options: dataScopeOptions,
        style: 'width: 100%',
        onChange: onDataScopeChange,
      },
    },
  ];
}
