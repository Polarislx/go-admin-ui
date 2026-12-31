import type { DictOptionVO } from '#/api/system/dict';
import type { ComputedRef } from 'vue';

import { computed } from 'vue';

import { z } from '#/adapter/form';
import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

/** 错过执行策略 */
export const misfireOptions = [
  { value: 1, label: '立即执行' },
  { value: 2, label: '执行一次' },
  { value: 3, label: '放弃执行' },
];

export function getJobSearchFormOptions(
  sysJobGroup: ComputedRef<DictOptionVO[]>,
  sysJobStatus: ComputedRef<DictOptionVO[]>,
): VbenFormProps {
  return {
    schema: [
      {
        component: 'Input',
        fieldName: 'jobName',
        label: '任务名称',
        componentProps: { placeholder: '请输入任务名称', allowClear: true },
      },
      {
        component: 'Select',
        fieldName: 'jobGroup',
        label: '任务分组',
        componentProps: {
          placeholder: '请选择任务分组',
          allowClear: true,
          options: computed(() => sysJobGroup.value),
        },
      },
      {
        component: 'Select',
        fieldName: 'status',
        label: '状态',
        componentProps: {
          placeholder: '请选择状态',
          allowClear: true,
          options: computed(() => sysJobStatus.value),
        },
      },
    ],
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  };
}

export const jobGridOptions: VxeTableGridOptions = {
  rowConfig: { keyField: 'jobId' },
  columns: [
    { type: 'checkbox', width: 50 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'jobName', title: '任务名称', minWidth: 140 },
    {
      field: 'jobGroup',
      title: '任务分组',
      width: 90,
      slots: { default: 'jobGroup' },
    },
    { field: 'cronExpression', title: 'Cron 表达式', minWidth: 140 },
    {
      field: 'invokeTarget',
      title: '调用目标',
      minWidth: 180,
      slots: { default: 'invokeTarget' },
    },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_job_status' },
      },
    },
    {
      field: 'action',
      title: '操作',
      width: 300,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
};

export function getJobFormOptions(
  sysJobGroup: ComputedRef<DictOptionVO[]>,
  sysJobStatus: ComputedRef<DictOptionVO[]>,
): VbenFormProps {
  return {
    showDefaultActions: false,
    schema: [
      {
        component: 'Input',
        fieldName: 'jobName',
        label: '任务名称',
        componentProps: { placeholder: '请输入任务名称' },
        rules: z.string().min(1, '请输入任务名称'),
      },
      {
        component: 'Select',
        fieldName: 'jobGroup',
        label: '任务分组',
        componentProps: {
          placeholder: '请选择任务分组',
          options: computed(() => sysJobGroup.value),
        },
        rules: z.string().min(1, '请选择任务分组'),
      },
      {
        component: 'Input',
        fieldName: 'invokeTarget',
        label: '调用目标',
        componentProps: { placeholder: '请输入调用目标' },
        rules: z.string().min(1, '请输入调用目标'),
      },
      {
        component: 'Input',
        fieldName: 'args',
        label: '调用参数',
        componentProps: { placeholder: '请输入调用参数' },
      },
      {
        component: 'Input',
        fieldName: 'cronExpression',
        label: 'Cron 表达式',
        componentProps: { placeholder: '请输入 Cron 表达式' },
        rules: z.string().min(1, '请输入 Cron 表达式'),
      },
      {
        component: 'RadioGroup',
        fieldName: 'concurrent',
        label: '是否并发',
        componentProps: {
          options: [
            { value: 0, label: '允许' },
            { value: 1, label: '禁止' },
          ],
        },
        defaultValue: 0,
      },
      {
        component: 'RadioGroup',
        fieldName: 'jobType',
        label: '任务类型',
        componentProps: {
          options: [
            { value: 1, label: 'API 调用' },
            { value: 2, label: '函数调用' },
          ],
        },
        defaultValue: 2,
      },
      {
        component: 'Select',
        fieldName: 'status',
        label: '状态',
        componentProps: {
          placeholder: '请选择状态',
          options: computed(() => sysJobStatus.value),
        },
      },
      {
        component: 'RadioGroup',
        fieldName: 'misfirePolicy',
        label: '错过执行策略',
        componentProps: {
          options: misfireOptions,
        },
        defaultValue: 1,
      },
    ],
  };
}

export const jobLogStateLabels = {
  closed: '已断开',
  connecting: '连接中',
  open: '已连接',
};

/** 视口保留的最大行数（防止大量日志导致 DOM 膨胀） */
export const MAX_LINES = 2000;
