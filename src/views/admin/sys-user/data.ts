import type { ComputedRef } from 'vue';

import type { DeptTreeNode } from '#/api/system/dept';
import type { DictOptionVO } from '#/api/system/dict';
import type { SysUserVO } from '#/api/system/user';

import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export const deptTreeFieldNames = {
  title: 'label',
  key: 'id',
  children: 'children',
};

const deptSelectFieldNames = {
  label: 'label',
  value: 'id',
  children: 'children',
};

export function getSearchFormSchema(
  statusOptions: ComputedRef<DictOptionVO[]>,
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'username',
      label: '用户名称',
      componentProps: {
        placeholder: '请输入用户名称',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'phone',
      label: '手机号码',
      componentProps: {
        placeholder: '请输入手机号码',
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

export const gridOptions: VxeTableGridOptions<SysUserVO> = {
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'username', title: '登录名称', minWidth: 100 },
    { field: 'nickName', title: '用户昵称', minWidth: 85 },
    { field: 'dept.deptName', title: '部门', minWidth: 85 },
    { field: 'phone', title: '手机号码', minWidth: 110 },
    {
      field: 'status',
      title: '状态',
      width: 96,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_common_status' },
      },
    },
    { field: 'createdAt', title: '创建时间', minWidth: 110 },
    {
      field: 'action',
      title: '操作',
      width: 200,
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
    keyField: 'userId',
  },
  checkboxConfig: {
    highlight: true,
  },
};

export function getUserFormSchema(
  deptOptions: ComputedRef<DeptTreeNode[]>,
  sexOptions: ComputedRef<DictOptionVO[]>,
  statusOptions: ComputedRef<DictOptionVO[]>,
  postOptions: ComputedRef<
    { disabled: boolean; label: string | undefined; value: string | undefined }[]
  >,
  roleOptions: ComputedRef<
    { disabled: boolean; label: string | undefined; value: string | undefined }[]
  >,
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'nickName',
      label: '用户昵称',
      rules: z.string().min(1, '请输入用户昵称'),
    },
    {
      component: 'TreeSelect',
      fieldName: 'deptId',
      label: '归属部门',
      rules: z.string().min(1, '请选择归属部门'),
      componentProps: {
        placeholder: '请选择归属部门',
        treeData: deptOptions,
        treeDefaultExpandAll: true,
        style: { width: '100%' },
        fieldNames: deptSelectFieldNames,
      },
    },
    {
      component: 'Input',
      fieldName: 'phone',
      label: '手机号码',
      rules: z.string().regex(/^1[3-9]\d{9}$/, '请输入正确的手机号码'),
      componentProps: {
        placeholder: '请输入手机号码',
        maxlength: 11,
      },
    },
    {
      component: 'Input',
      fieldName: 'email',
      label: '邮箱',
      rules: z.string().email('请输入正确的邮箱地址'),
      componentProps: {
        placeholder: '请输入邮箱',
        maxlength: 50,
      },
    },
    {
      component: 'Input',
      fieldName: 'username',
      label: '登录名称',
      rules: z.string().min(1, '请输入登录名称'),
      componentProps: {
        placeholder: '请输入登录名称',
      },
    },
    {
      component: 'InputPassword',
      fieldName: 'password',
      label: '登录密码',
      help: '新增默认 123456，编辑时留空则不修改原密码',
      componentProps: {
        placeholder: '请输入登录密码',
      },
    },
    {
      component: 'Select',
      fieldName: 'sex',
      label: '性别',
      componentProps: {
        placeholder: '请选择性别',
        style: 'width: 100%',
        options: sexOptions,
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'status',
      label: '状态',
      defaultValue: '0',
      componentProps: {
        options: statusOptions,
        buttonStyle: 'solid',
        optionType: 'button',
      },
    },
    {
      component: 'Select',
      fieldName: 'postId',
      label: '岗位',
      componentProps: {
        placeholder: '请选择岗位',
        style: 'width: 100%',
        options: postOptions,
      },
    },
    {
      component: 'Select',
      fieldName: 'roleId',
      label: '角色',
      componentProps: {
        placeholder: '请选择角色',
        style: 'width: 100%',
        options: roleOptions,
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

export const resetPasswordFormSchema: VbenFormSchema[] = [
  {
    component: 'Input',
    fieldName: 'username',
    label: '用户',
    componentProps: { disabled: true },
  },
  {
    component: 'InputPassword',
    fieldName: 'password',
    label: '新密码',
    rules: z
      .string()
      .min(6, '密码长度不能少于6位')
      .max(20, '密码长度不能超过20位'),
    componentProps: { placeholder: '请输入新密码' },
  },
];
