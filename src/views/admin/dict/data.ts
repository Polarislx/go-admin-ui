import type { DictOptionVO } from '#/api/system/dict';
import type { ComputedRef } from 'vue';

import { computed } from 'vue';

import { z } from '#/adapter/form';
import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const typeSearchFormOptions: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'dictName',
      label: '字典名称',
      componentProps: {
        placeholder: '请输入字典名称',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'dictType',
      label: '字典编码',
      componentProps: {
        placeholder: '请输入字典编码',
        allowClear: true,
      },
    },
  ],
  wrapperClass: 'grid-cols-2',
  showCollapseButton: false,
  submitOnChange: false,
  submitOnEnter: true,
};

export const typeGridOptions: VxeTableGridOptions = {
  columns: [
    { type: 'checkbox', width: 50 },
    { field: 'dictName', title: '字典名称', minWidth: 120 },
    { field: 'dictType', title: '字典编码', minWidth: 140 },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_common_status' },
      },
    },
    { field: 'remark', title: '备注', minWidth: 120 },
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
  height: 'auto',
  toolbarConfig: {
    custom: true,
    refresh: true,
  },
  rowConfig: {
    keyField: 'id',
    isCurrent: true,
    isHover: true,
  },
};

export function getDataSearchFormOptions(
  sysNormalDisable: ComputedRef<DictOptionVO[]>,
): VbenFormProps {
  return {
    schema: [
      {
        component: 'Input',
        fieldName: 'dictLabel',
        label: '字典标签',
        componentProps: {
          placeholder: '请输入字典标签',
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
          options: computed(() => sysNormalDisable.value),
        },
      },
    ],
    wrapperClass: 'grid-cols-2',
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  };
}

export const dataGridOptions: VxeTableGridOptions = {
  columns: [
    { type: 'checkbox', width: 50 },
    { field: 'dictLabel', title: '字典标签', minWidth: 120 },
    { field: 'dictValue', title: '字典键值', minWidth: 120 },
    {
      field: 'colorType',
      title: '颜色类型',
      width: 100,
      slots: {
        default: 'colorType',
      },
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
    { field: 'remark', title: '备注', minWidth: 160 },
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
  height: 'auto',
  toolbarConfig: {
    custom: true,
    refresh: true,
    zoom: true,
  },
  rowConfig: {
    keyField: 'dictCode',
  },
  checkboxConfig: {
    highlight: true,
  },
};

export function getTypeFormOptions(
  sysNormalDisable: ComputedRef<DictOptionVO[]>,
): VbenFormProps {
  return {
    schema: [
      {
        component: 'Input',
        fieldName: 'dictName',
        label: '字典名称',
        rules: z.string().min(1, '请输入字典名称'),
      },
      {
        component: 'Input',
        fieldName: 'dictType',
        label: '字典类型',
        rules: z.string().min(1, '请输入字典类型'),
      },
      {
        component: 'RadioGroup',
        fieldName: 'status',
        label: '状态',
        defaultValue: '2',
        componentProps: {
          options: computed(() => sysNormalDisable.value),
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
    ],
    showDefaultActions: false,
  };
}

export function getDataFormOptions(
  sysNormalDisable: ComputedRef<DictOptionVO[]>,
): VbenFormProps {
  return {
    schema: [
      {
        component: 'Input',
        fieldName: 'dictType',
        label: '字典类型',
        componentProps: {
          disabled: true,
        },
      },
      {
        component: 'Input',
        fieldName: 'dictLabel',
        label: '字典标签',
        rules: z.string().min(1, '请输入字典标签'),
      },
      {
        component: 'Input',
        fieldName: 'dictValue',
        label: '字典键值',
        rules: z.string().min(1, '请输入字典键值'),
      },
      {
        component: 'InputNumber',
        fieldName: 'dictSort',
        label: '显示排序',
        defaultValue: 0,
        componentProps: {
          min: 0,
          style: 'width: 100%',
        },
      },
      {
        component: 'Select',
        fieldName: 'colorType',
        label: '颜色类型',
        defaultValue: 'default',
        componentProps: {
          placeholder: '请选择颜色类型',
          allowClear: true,
          style: 'width: 100%',
          options: [
            { label: '默认', value: 'default' },
            { label: '主要', value: 'primary' },
            { label: '成功', value: 'success' },
            { label: '信息', value: 'info' },
            { label: '警告', value: 'warning' },
            { label: '危险', value: 'danger' },
          ],
        },
      },
      {
        component: 'Input',
        fieldName: 'cssClass',
        label: 'CSS 样式',
        componentProps: {
          placeholder: '请输入 CSS Class 或十六进制颜色（如 #1677ff）',
          allowClear: true,
        },
      },
      {
        component: 'RadioGroup',
        fieldName: 'status',
        label: '状态',
        defaultValue: '2',
        componentProps: {
          options: computed(() => sysNormalDisable.value),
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
    ],
    showDefaultActions: false,
  };
}
