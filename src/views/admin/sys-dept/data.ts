import type { ComputedRef, Ref } from 'vue';

import type { SysDeptVO } from '#/api/system/dept';
import type { DictOptionVO } from '#/api/system/dict';

import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

const ROOT_ID = '0';

export function getSearchFormSchema(
  statusOptions: ComputedRef<DictOptionVO[]>,
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'deptName',
      label: '部门名称',
      componentProps: {
        placeholder: '请输入部门名称',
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

export const gridOptions: VxeTableGridOptions<SysDeptVO> = {
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'deptName', title: '部门名称', minWidth: 200, treeNode: true },
    {
      field: 'leaderName',
      title: '负责人',
      width: 110,
      formatter: ({ cellValue }: { cellValue: null | string | undefined }) =>
        cellValue || '-',
    },
    {
      field: 'phone',
      title: '联系电话',
      width: 130,
      formatter: ({ cellValue }: { cellValue: null | string | undefined }) =>
        cellValue || '-',
    },
    {
      field: 'email',
      title: '邮箱',
      minWidth: 160,
      formatter: ({ cellValue }: { cellValue: null | string | undefined }) =>
        cellValue || '-',
    },
    { field: 'sort', title: '排序', width: 70 },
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
      width: 250,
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
    keyField: 'deptId',
  },
  treeConfig: {
    children: 'children',
    expandAll: true,
  },
  pagerConfig: {
    enabled: false,
  },
};

export function getDeptFormSchema<T>(
  deptTreeData: Ref<T[]>,
  leaderOptions: Ref<{ label: string; value: string }[]>,
  statusOptions: ComputedRef<DictOptionVO[]>,
): VbenFormSchema[] {
  return [
    {
      component: 'TreeSelect',
      fieldName: 'parentId',
      label: '上级部门',
      rules: z.string().min(1, '请选择上级部门'),
      componentProps: {
        placeholder: '请选择上级部门',
        treeData: deptTreeData,
        fieldNames: {
          label: 'deptName',
          value: 'deptId',
          children: 'children',
        },
        treeDefaultExpandAll: true,
        showSearch: true,
        treeNodeFilterProp: 'deptName',
        style: 'width: 100%',
      },
      defaultValue: ROOT_ID,
    },
    {
      component: 'Input',
      fieldName: 'deptName',
      label: '部门名称',
      rules: z
        .string()
        .min(1, '请输入部门名称')
        .max(50, '部门名称不能超过 50 个字符'),
      componentProps: {
        placeholder: '请输入部门名称',
        maxlength: 50,
      },
    },
    {
      component: 'Select',
      fieldName: 'leaderUserId',
      label: '负责人',
      componentProps: {
        placeholder: '请选择负责人',
        allowClear: true,
        showSearch: true,
        optionFilterProp: 'label',
        options: leaderOptions,
      },
    },
    {
      component: 'Input',
      fieldName: 'phone',
      label: '联系电话',
      rules: z
        .string()
        .regex(/^1\d{10}$/, '请输入正确的手机号码')
        .or(z.literal('')),
      componentProps: {
        placeholder: '请输入联系电话',
        maxlength: 11,
      },
    },
    {
      component: 'Input',
      fieldName: 'email',
      label: '邮箱',
      rules: z.string().email('请输入正确的邮箱地址').or(z.literal('')),
      componentProps: {
        placeholder: '请输入邮箱',
        maxlength: 50,
      },
    },
    {
      component: 'InputNumber',
      fieldName: 'sort',
      label: '显示排序',
      defaultValue: 10,
      componentProps: {
        min: 0,
        style: 'width: 100%',
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'status',
      label: '部门状态',
      defaultValue: '0',
      componentProps: {
        options: statusOptions,
        optionType: 'button',
        buttonStyle: 'solid',
      },
    },
  ];
}
