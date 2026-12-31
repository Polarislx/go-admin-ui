import type { GenTableVO } from '#/api/infra/gen';

import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const genSearchFormOptions: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'tableName',
      label: '表名称',
      componentProps: { placeholder: '请输入表名称', allowClear: true },
    },
    {
      component: 'Input',
      fieldName: 'tableComment',
      label: '表描述',
      componentProps: { placeholder: '请输入表描述', allowClear: true },
    },
  ],
  showCollapseButton: false,
  submitOnChange: false,
  submitOnEnter: true,
};

export const genGridOptions: VxeTableGridOptions<GenTableVO> = {
  rowConfig: { keyField: 'tableId' },
  checkboxConfig: { highlight: true },
  columns: [
    { type: 'checkbox', width: 48, fixed: 'left' },
    { type: 'seq', title: '序号', width: 60, fixed: 'left' },
    { field: 'tableName', title: '表名称', minWidth: 160, fixed: 'left' },
    { field: 'tableComment', title: '表描述', minWidth: 170 },
    { field: 'className', title: '实体名称', minWidth: 140 }, 
    {
      field: 'tplCategory',
      title: '生成模式',
      width: 150,
      slots: { default: 'tplCategory' },
    },
    { field: 'createdAt', title: '创建时间', minWidth: 140 },
    { field: 'updatedAt', title: '更新时间', minWidth: 140 },
    {
      field: 'action',
      title: '操作',
      width: 330,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
  toolbarConfig: { custom: true, refresh: true, zoom: true },
};

export const importSearchFormOptions: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'tableName',
      label: '表名称',
      componentProps: { placeholder: '请输入表名称', allowClear: true },
    },
    {
      component: 'Input',
      fieldName: 'tableComment',
      label: '表注释',
      componentProps: { placeholder: '请输入表注释', allowClear: true },
    },
  ],
  showCollapseButton: false,
  submitOnChange: false,
  submitOnEnter: true,
};

export const importGridOptions: VxeTableGridOptions = {
  rowConfig: { keyField: 'tableName' },
  checkboxConfig: { highlight: true },
  columns: [
    { type: 'checkbox', width: 48 },
    { type: 'seq', title: '序号', width: 60 },
    { field: 'tableName', title: '表名称', minWidth: 220 },
    { field: 'tableComment', title: '表注释', minWidth: 240 },
    { field: 'createdAt', title: '创建时间', minWidth: 170 },
  ],
  pagerConfig: { pageSize: 10, pageSizes: [10, 20, 50] },
};

export const categoryOptions = [
  { label: '单表（增删改查）', value: 'crud' },
  { label: '树表', value: 'tree' },
  { label: '主子表', value: 'sub' },
];

export const generateTypeOptions = [
  { label: '下载 ZIP 压缩包', value: 'zip' },
  { label: '下载 ZIP（自定义根路径）', value: 'path' },
];

export const queryTypeOptions = [
  'EQ',
  'NE',
  'LIKE',
  'GT',
  'GE',
  'LT',
  'LE',
  'BETWEEN',
  'IN',
].map((value) => ({ label: value, value }));

export const htmlTypeOptions = [
  { label: '输入框', value: 'input' },
  { label: '文本域', value: 'textarea' },
  { label: '数字输入', value: 'number' },
  { label: '下拉框', value: 'select' },
  { label: '单选框', value: 'radio' },
  { label: '复选框', value: 'checkbox' },
  { label: '开关', value: 'switch' },
  { label: '日期', value: 'date' },
  { label: '日期时间', value: 'datetime' },
  { label: '文件上传', value: 'upload' },
  { label: '富文本', value: 'editor' },
];

export const goTypeOptions = [
  'string',
  'int',
  'int64',
  'uint',
  'uint64',
  'float64',
  'bool',
  'time.Time',
  '[]byte',
].map((value) => ({ label: value, value }));

export const relationTypeOptions = [
  { label: '一对多', value: 'one-to-many' },
  { label: '一对一', value: 'one-to-one' },
];

export function categoryLabel(category?: string) {
  return categoryOptions.find((item) => item.value === category)?.label ?? '单表';
}

/** information_schema 在 MySQL/PostgreSQL 中可能返回不同大小写或下划线字段 */
export function normalizeDbTable(row: Record<string, any>) {
  return {
    ...row,
    tableName:
      row.tableName ?? row.table_name ?? row.TABLE_NAME ?? row.TableName ?? '',
    tableComment:
      row.tableComment ??
      row.table_comment ??
      row.TABLE_COMMENT ??
      row.TableComment ??
      '',
    createdAt:
      row.createdAt ?? row.createTime ?? row.CREATE_TIME ?? row.create_time ?? '',
  };
}
