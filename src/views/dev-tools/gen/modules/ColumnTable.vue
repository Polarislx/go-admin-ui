<script setup lang="ts">
import type { GenTableColumnVO } from '#/api/infra/gen';

import { Checkbox, Input, Select, Table as ATable } from 'antdv-next';

import { goTypeOptions, htmlTypeOptions, queryTypeOptions } from '../data';

interface DictOption {
  label: string;
  value: string;
}

defineProps<{ dictOptions: DictOption[] }>();

const columns = defineModel<GenTableColumnVO[]>({ required: true });

type EditableFlag =
  | 'isRequired'
  | 'isInsert'
  | 'isEdit'
  | 'isList'
  | 'isQuery';

interface FlagColumn {
  key: EditableFlag;
  title: string;
  inverted?: boolean;
}

const flagColumns: FlagColumn[] = [
  { key: 'isInsert', title: '插入' },
  { key: 'isEdit', title: '编辑' },
  { key: 'isList', title: '列表' },
  { key: 'isQuery', title: '查询' },
  { key: 'isRequired', title: '允许空', inverted: true },
];

const tableColumns = [
  { title: '字段列名', key: 'columnName', dataIndex: 'columnName', fixed: 'left' as const, width: 170 },
  { title: '字段描述', key: 'columnComment', dataIndex: 'columnComment', width: 180 },
  { title: '物理类型', key: 'columnType', dataIndex: 'columnType', width: 140 },
  { title: 'Go 类型', key: 'goType', dataIndex: 'goType', width: 150 },
  { title: 'Go 属性', key: 'goField', dataIndex: 'goField', width: 160 },
  { title: 'JSON 名称', key: 'jsonField', dataIndex: 'jsonField', width: 150 },
  ...flagColumns.map((item) => ({
    title: item.title,
    key: item.key,
    dataIndex: item.key,
    width: 80,
  })),
  { title: '查询方式', key: 'queryType', dataIndex: 'queryType', width: 140 },
  { title: '显示类型', key: 'htmlType', dataIndex: 'htmlType', width: 140 },
  { title: '字典类型', key: 'dictType', dataIndex: 'dictType', width: 180 },
];

function flagValue(value: unknown) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

function getFlagColumn(key: unknown) {
  return flagColumns.find((item) => item.key === key);
}

function isColumnFlag(key: unknown): key is EditableFlag {
  return Boolean(getFlagColumn(key));
}

function getColumnFlag(record: GenTableColumnVO, key: unknown) {
  const config = getFlagColumn(key);
  if (!config) return false;
  const enabled = flagValue(
    (record as unknown as Record<string, unknown>)[config.key],
  );
  return config.inverted ? !enabled : enabled;
}

function changeColumnFlag(
  record: GenTableColumnVO,
  key: unknown,
  checked: boolean | number | string,
) {
  const config = getFlagColumn(key);
  if (!config) return;
  const enabled = flagValue(checked);
  setColumnFlag(record, config.key, config.inverted ? !enabled : enabled);
}

function getCellValue(record: GenTableColumnVO, key: unknown) {
  if (typeof key !== 'number' && typeof key !== 'string') return '-';
  return (record as unknown as Record<string, unknown>)[String(key)] ?? '-';
}

function setColumnFlag(
  record: GenTableColumnVO,
  field: EditableFlag,
  enabled: boolean,
) {
  const target = record as unknown as Record<string, unknown>;
  target[field] = enabled ? '1' : '0';
  const mirrors: Partial<Record<EditableFlag, string>> = {
    isRequired: 'required',
    isInsert: 'insert',
    isEdit: 'edit',
    isQuery: 'query',
    isList: 'list',
  };
  const mirror = mirrors[field];
  if (mirror) target[mirror] = field === 'isList' ? (enabled ? '1' : '0') : enabled;
}

function rowKey(record: GenTableColumnVO) {
  return String(record.columnId ?? record.columnName ?? columns.value.indexOf(record));
}
</script>

<template>
  <div>
    <div class="mb-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>字段列名和物理类型来自数据库，其余为代码生成所需配置。</span>
      <span class="shrink-0">共 {{ columns.length }} 个字段 · 保存后生效</span>
    </div>
    <ATable
      :columns="tableColumns"
      :data-source="columns"
      :pagination="false"
      :row-key="rowKey"
      :scroll="{ x: 1800, y: 560 }"
      size="small"
      bordered
    >
      <template #bodyCell="{ column, record }">
        <Input
          v-if="column.key === 'columnComment'"
          v-model:value="record.columnComment"
          size="small"
          placeholder="字段说明"
        />
        <Select
          v-else-if="column.key === 'goType'"
          v-model:value="record.goType"
          :options="goTypeOptions"
          class="w-full"
          size="small"
          show-search
          allow-clear
          placeholder="Go 类型"
        />
        <Input
          v-else-if="column.key === 'goField'"
          v-model:value="record.goField"
          size="small"
          placeholder="Go 属性名"
        />
        <Input
          v-else-if="column.key === 'jsonField'"
          v-model:value="record.jsonField"
          size="small"
          placeholder="JSON 名称"
        />
        <Checkbox
          v-else-if="isColumnFlag(column.key)"
          :checked="getColumnFlag(record, column.key)"
          @change="changeColumnFlag(record, column.key, $event.target.checked)"
        />
        <Select
          v-else-if="column.key === 'queryType'"
          v-model:value="record.queryType"
          :options="queryTypeOptions"
          class="w-full"
          size="small"
          allow-clear
        />
        <Select
          v-else-if="column.key === 'htmlType'"
          v-model:value="record.htmlType"
          :options="htmlTypeOptions"
          class="w-full"
          size="small"
          allow-clear
        />
        <Select
          v-else-if="column.key === 'dictType'"
          v-model:value="record.dictType"
          :options="dictOptions"
          class="w-full"
          size="small"
          show-search
          allow-clear
          option-filter-prop="label"
          placeholder="无字典"
        />
        <span v-else>{{ getCellValue(record, column.key) }}</span>
      </template>
    </ATable>
  </div>
</template>
