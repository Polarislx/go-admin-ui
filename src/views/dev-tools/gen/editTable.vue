<script setup lang="ts">
import type {
  GenTableColumnVO,
  GenTableRelationVO,
  GenTableVO,
  GenTemplateResultVO,
  GenTemplateVO,
} from '#/api/infra/gen';
import type { SysMenuVO } from '#/api/system/menu';

import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  Alert,
  Button,
  message,
  Select,
  Spin,
  Table as ATable,
} from 'antdv-next';

import {
  getGenTableApi,
  getGenTableByNameApi,
  getGenTableTreeApi,
  getGenTemplatesApi,
  updateGenTableApi,
} from '#/api/infra/gen';
import { getDictTypeListApi } from '#/api/system/dict';
import { getMenuListApi, MenuType } from '#/api/system/menu';
import { useVbenForm, z } from '#/adapter/form';

import {
  categoryOptions,
  generateTypeOptions,
  relationTypeOptions,
} from './data';
import ColumnTable from './modules/ColumnTable.vue';

defineOptions({ name: 'EditTable' });

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const activeStep = ref(0);
const activeCategory = ref('crud');
const tableInfo = ref<GenTableVO>({});
const columns = ref<GenTableColumnVO[]>([]);
const relations = ref<GenTableRelationVO[]>([]);
const menus = ref<SysMenuVO[]>([]);
const allTables = ref<GenTableVO[]>([]);
const templates = ref<GenTemplateVO[]>([]);
const dictOptions = ref<{ label: string; value: string }[]>([]);
const relationColumnCache = ref<Record<string, GenTableColumnVO[]>>({});

const stepItems = [
  { title: '基本信息' },
  { title: '字段信息' },
  { title: '生成信息' },
];

const menuTreeData = computed(() => buildMenuTree(menus.value));
const columnOptions = computed(() =>
  columns.value.map((column) => ({
    label: `${column.columnName ?? ''} ${column.columnComment ?? ''}`.trim(),
    value: column.columnName ?? '',
  })),
);
const backendTemplateOptions = computed(() => getTemplateOptions('backend'));
const frontendTemplateOptions = computed(() => getTemplateOptions('frontend'));
const tableOptions = computed(() => {
  const result = allTables.value.map((table) => ({
    label: `${table.tableName ?? ''} ${table.tableComment ?? ''}`.trim(),
    value: String(table.tableId),
  }));
  const currentId = String(tableInfo.value.tableId ?? '');
  if (currentId && !result.some((item) => item.value === currentId)) {
    result.unshift({
      label: `${tableInfo.value.tableName ?? ''} ${tableInfo.value.tableComment ?? ''}`.trim(),
      value: currentId,
    });
  }
  return result;
});

const [BasicForm, basicFormApi] = useVbenForm({
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
  schema: [
    {
      component: 'Input',
      fieldName: 'tableName',
      label: '表名称',
      componentProps: { placeholder: '请输入数据库表名称' },
      rules: z.string().min(1, '请输入表名称'),
    },
    {
      component: 'Input',
      fieldName: 'tableComment',
      label: '表描述',
      componentProps: { placeholder: '请输入表描述' },
      rules: z.string().min(1, '请输入表描述'),
    },
    {
      component: 'Input',
      fieldName: 'className',
      label: '实体名称',
      componentProps: { placeholder: '如 SysUser' },
      rules: z.string().min(1, '请输入实体名称'),
    },
    {
      component: 'Input',
      fieldName: 'functionAuthor',
      label: '作者',
      componentProps: { placeholder: '请输入作者' },
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: '备注',
      formItemClass: 'col-span-2',
      componentProps: { placeholder: '请输入备注', rows: 2 },
    },
  ],
});

const [GenerationForm, generationFormApi] = useVbenForm({
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
  schema: [
    {
      component: 'Select',
      fieldName: 'tplCategory',
      label: '生成模式',
      componentProps: {
        options: categoryOptions,
        onChange: (value: any) => handleCategoryChange(String(value)),
      },
      rules: z.string().min(1, '请选择生成模式'),
      defaultValue: 'crud',
    },
    {
      component: 'TreeSelect',
      fieldName: 'parentMenuId',
      label: '上级菜单',
      componentProps: {
        placeholder: '请选择生成菜单的上级节点',
        treeData: menuTreeData,
        fieldNames: { label: 'name', value: 'menuId', children: 'children' },
        treeDefaultExpandAll: true,
        showSearch: true,
        treeNodeFilterProp: 'name',
        allowClear: true,
        style: { width: '100%' },
      },
    },
    {
      component: 'Input',
      fieldName: 'moduleName',
      label: '后端模块名',
      componentProps: { placeholder: '如 system' },
      rules: z.string().min(1, '请输入后端模块名'),
    },
    {
      component: 'Input',
      fieldName: 'moduleFrontName',
      label: '前端模块名',
      componentProps: { placeholder: '如 system' },
    },
    {
      component: 'Input',
      fieldName: 'businessName',
      label: '业务名称',
      componentProps: { placeholder: '如 memberUser' },
      rules: z.string().min(1, '请输入业务名称'),
    },
    {
      component: 'Input',
      fieldName: 'functionName',
      label: '类描述',
      componentProps: { placeholder: '如 会员用户' },
      rules: z.string().min(1, '请输入类描述'),
    },
    {
      component: 'Input',
      fieldName: 'packageName',
      label: '后端包名',
      componentProps: { placeholder: '如 admin' },
      rules: z.string().min(1, '请输入后端包名'),
    },
    {
      component: 'Checkbox',
      fieldName: 'generateApp',
      label: '生成 App 接口',
      defaultValue: false,
    },
    {
      component: 'Select',
      fieldName: 'backendTemplate',
      label: '后端模板',
      componentProps: {
        options: backendTemplateOptions,
        placeholder: '请选择后端模板（空则使用默认）',
        showSearch: true,
        allowClear: true,
        optionFilterProp: 'label',
      },
    },
    {
      component: 'Select',
      fieldName: 'frontendTemplate',
      label: '前端模板',
      componentProps: {
        options: frontendTemplateOptions,
        placeholder: '请选择前端模板（空则使用默认）',
        showSearch: true,
        allowClear: true,
        optionFilterProp: 'label',
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'generateType',
      label: '生成方式',
      componentProps: { options: generateTypeOptions },
      defaultValue: 'zip',
      formItemClass: 'col-span-2',
    },
    {
      component: 'Input',
      fieldName: 'dataSource',
      label: '数据源',
      componentProps: { placeholder: '留空使用默认数据源' },
    },
    {
      component: 'Input',
      fieldName: 'genPath',
      label: 'ZIP 根路径',
      componentProps: { placeholder: '可选，添加到 ZIP 内所有文件路径前' },
      dependencies: {
        triggerFields: ['generateType'],
        show: (values) => values.generateType === 'path',
      },
    },
    {
      component: 'Input',
      fieldName: 'backendPath',
      label: '后端生成路径',
      componentProps: { placeholder: '后端代码输出目录' },
      dependencies: {
        triggerFields: ['generateType'],
        show: (values) => values.generateType === 'path',
      },
    },
    {
      component: 'Input',
      fieldName: 'frontendPath',
      label: '前端生成路径',
      componentProps: { placeholder: '前端代码输出目录' },
      dependencies: {
        triggerFields: ['generateType'],
        show: (values) => values.generateType === 'path',
      },
    },
    {
      component: 'Select',
      fieldName: 'treeParentColumn',
      label: '树父级字段',
      componentProps: { options: columnOptions, allowClear: true, placeholder: '请选择父级字段' },
      dependencies: {
        triggerFields: ['tplCategory'],
        show: (values) => values.tplCategory === 'tree',
      },
    },
    {
      component: 'Select',
      fieldName: 'treeNameColumn',
      label: '树名称字段',
      componentProps: { options: columnOptions, allowClear: true, placeholder: '请选择名称字段' },
      dependencies: {
        triggerFields: ['tplCategory'],
        show: (values) => values.tplCategory === 'tree',
      },
    },
    {
      component: 'Select',
      fieldName: 'treeSortColumn',
      label: '树排序字段',
      componentProps: { options: columnOptions, allowClear: true, placeholder: '请选择排序字段' },
      dependencies: {
        triggerFields: ['tplCategory'],
        show: (values) => values.tplCategory === 'tree',
      },
    },
  ],
});

const relationTableColumns = [
  { title: '主表', key: 'masterTableId', width: 220 },
  { title: '主字段', key: 'masterColumn', width: 180 },
  { title: '子表', key: 'subTableId', width: 220 },
  { title: '子字段', key: 'subColumn', width: 180 },
  { title: '关系类型', key: 'relationType', width: 140 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
];

function buildMenuTree(items: SysMenuVO[]): SysMenuVO[] {
  const nodes: SysMenuVO[] = items
    .filter((item) => item.menuId !== undefined && item.menuType !== MenuType.BUTTON)
    .map((item) => ({
      ...item,
      menuId: String(item.menuId),
      parentId: String(item.parentId ?? '0'),
      children: [],
    }));
  const nodeMap = new Map(nodes.map((node) => [String(node.menuId), node]));
  const roots: SysMenuVO[] = [
    { menuId: '0', parentId: '0', name: '主目录', children: [] },
  ];
  for (const node of nodes) {
    const parent = nodeMap.get(String(node.parentId));
    if (parent && parent !== node) parent.children?.push(node);
    else roots.push(node);
  }
  return roots;
}

function normalizeTemplates(result: GenTemplateResultVO): GenTemplateVO[] {
  if (Array.isArray(result)) return result;
  return [
    ...(result.backend ?? []).map((item) => ({ ...item, type: 'backend' })),
    ...(result.frontend ?? []).map((item) => ({ ...item, type: 'frontend' })),
  ];
}

function getTemplateOptions(target: 'backend' | 'frontend') {
  return templates.value
    .filter((template) => {
      const type = (template.type ?? template.category ?? '').toLowerCase();
      if (!type) return true;
      return target === 'frontend'
        ? type.includes('front') || type.includes('web') || type.includes('ui')
        : type.includes('back') || type.includes('server') || type.includes('go');
    })
    .map((template) => {
      const value = String(
        template.code ?? template.value ?? template.name ?? template.path ?? '',
      );
      const name = template.name ?? template.code ?? template.value ?? value;
      return {
        label: `${name}${template.description ? ` - ${template.description}` : ''}`,
        value,
      };
    })
    .filter((item) => item.value);
}

function handleCategoryChange(category: string) {
  activeCategory.value = category;
  tableInfo.value.tplCategory = category;
  if (category === 'sub' && relations.value.length === 0) addRelation();
}

function addRelation() {
  relations.value.push({
    masterTableId: String(tableInfo.value.tableId ?? ''),
    relationType: 'one-to-many',
  });
}

function getRelationColumnOptions(tableId?: string) {
  const id = String(tableId ?? '');
  if (!id) return [];
  const source =
    id === String(tableInfo.value.tableId ?? '')
      ? columns.value
      : (relationColumnCache.value[id] ??
        allTables.value.find((table) => String(table.tableId) === id)?.columns ??
        []);
  return source.map((column) => ({
    label: `${column.columnName ?? ''} ${column.columnComment ?? ''}`.trim(),
    value: column.columnName ?? '',
  }));
}

async function ensureRelationColumns(tableId?: string) {
  const id = String(tableId ?? '');
  if (
    !id ||
    id === String(tableInfo.value.tableId ?? '') ||
    relationColumnCache.value[id]
  ) {
    return;
  }
  const existing = allTables.value.find((table) => String(table.tableId) === id);
  if (existing?.columns?.length) {
    relationColumnCache.value[id] = existing.columns;
    return;
  }
  try {
    const detail = await getGenTableApi(id);
    relationColumnCache.value[id] = detail.list ?? detail.info.columns ?? [];
  } catch {
    // 请求层已提示
  }
}

function handleRelationTableChange(
  relation: GenTableRelationVO,
  field: 'masterTableId' | 'subTableId',
  value: string,
) {
  relation[field] = String(value);
  if (field === 'masterTableId') relation.masterColumn = undefined;
  else relation.subColumn = undefined;
  ensureRelationColumns(relation[field]);
}

async function loadSupportData() {
  const [menuResult, dictResult, tableResult, templateResult] =
    await Promise.allSettled([
      getMenuListApi(),
      getDictTypeListApi(),
      getGenTableTreeApi(),
      getGenTemplatesApi(),
    ]);
  if (menuResult.status === 'fulfilled') menus.value = menuResult.value ?? [];
  if (dictResult.status === 'fulfilled') {
    dictOptions.value = (dictResult.value ?? [])
      .filter((item) => item.dictType)
      .map((item) => ({
        label: `${item.dictName ?? item.dictType}（${item.dictType}）`,
        value: String(item.dictType),
      }));
  }
  if (tableResult.status === 'fulfilled') allTables.value = tableResult.value ?? [];
  if (templateResult.status === 'fulfilled') {
    templates.value = normalizeTemplates(templateResult.value);
  }
}

async function loadDetail() {
  const id = route.query.id ? String(route.query.id) : '';
  const tableName = route.query.tableName ? String(route.query.tableName) : '';
  if (!id && !tableName) {
    message.warning('缺少表配置 ID 或表名称');
    return;
  }
  loading.value = true;
  try {
    const detail = id
      ? await getGenTableApi(id)
      : await getGenTableByNameApi(tableName);
    const category =
      detail.info.tplCategory ?? (detail.info.tree ? 'tree' : 'crud');
    tableInfo.value = {
      ...detail.info,
      tableId: String(detail.info.tableId ?? id),
      parentMenuId:
        detail.info.parentMenuId === undefined
          ? undefined
          : String(detail.info.parentMenuId),
      tplCategory: category,
      generateApp: detail.info.generateApp ?? false,
      generateType: detail.info.generateType ?? 'zip',
    };
    columns.value = detail.list ?? detail.info.columns ?? [];
    relations.value = detail.relations ?? [];
    activeCategory.value = category;
    basicFormApi.setValues(tableInfo.value);
    generationFormApi.setValues(tableInfo.value);
    await Promise.all(
      relations.value.flatMap((relation) => [
        ensureRelationColumns(relation.masterTableId),
        ensureRelationColumns(relation.subTableId),
      ]),
    );
  } catch {
    // 请求层已提示
  } finally {
    loading.value = false;
  }
}

async function handleNext() {
  if (activeStep.value === 0) {
    const result = await basicFormApi.validate();
    if (!result.valid) return;
  }
  if (activeStep.value < stepItems.length - 1) activeStep.value += 1;
}

function handlePrevious() {
  if (activeStep.value > 0) activeStep.value -= 1;
}

function handleStepChange(step: number) {
  activeStep.value = step;
}

async function handleSave() {
  const basicResult = await basicFormApi.validate();
  if (!basicResult.valid) {
    activeStep.value = 0;
    return;
  }
  const generationResult = await generationFormApi.validate();
  if (!generationResult.valid) {
    activeStep.value = 2;
    return;
  }
  if (activeCategory.value === 'tree') {
    const values = generationResult.values ?? {};
    if (!values.treeParentColumn || !values.treeNameColumn) {
      activeStep.value = 2;
      message.warning('树表模式请配置树父级字段和树名称字段');
      return;
    }
  }
  if (activeCategory.value === 'sub') {
    if (relations.value.length === 0) {
      activeStep.value = 2;
      message.warning('主子表模式请至少添加一条主子关系');
      return;
    }
    const invalid = relations.value.some(
      (relation) =>
        !relation.masterTableId ||
        !relation.subTableId ||
        !relation.masterColumn ||
        !relation.subColumn ||
        !relation.relationType,
    );
    if (invalid) {
      activeStep.value = 2;
      message.warning('请完整配置主表、子表、主字段、子字段和关系类型');
      return;
    }
  }

  const basicValues = (await basicFormApi.getValues()) as GenTableVO;
  const generationValues = (await generationFormApi.getValues()) as GenTableVO;
  const info: GenTableVO = {
    ...tableInfo.value,
    ...basicValues,
    ...generationValues,
    tplCategory: activeCategory.value,
    crud: activeCategory.value === 'crud',
    tree: activeCategory.value === 'tree',
  };
  if (activeCategory.value === 'tree') {
    info.treeCode = info.pkColumn;
    info.treeParentCode = info.treeParentColumn;
    info.treeName = info.treeNameColumn;
    info.params = {
      ...info.params,
      treeCode: info.pkColumn,
      treeParentCode: info.treeParentColumn,
      treeName: info.treeNameColumn,
    };
  }
  const previousDefaultBackendPath = `internal/modules/${tableInfo.value.moduleName ?? ''}`;
  if (info.backendPath === previousDefaultBackendPath) {
    info.backendPath = `internal/modules/${info.moduleName}`;
  }
  delete info.columns;
  // 审计时间由后端维护，且详情返回格式不能直接绑定到 time.Time。
  delete info.createdAt;
  delete info.updatedAt;

  saving.value = true;
  try {
    await updateGenTableApi({
      info,
      list: columns.value.map((column, index) => ({
        ...column,
        tableId: info.tableId,
        sort: column.sort ?? index + 1,
      })),
      relations: activeCategory.value === 'sub' ? relations.value : [],
    });
    message.success('代码生成配置保存成功');
    await router.push('/dev-tools/gen');
  } catch {
    // 请求层已提示
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  loadSupportData();
  loadDetail();
});
</script>

<template>
  <Page>
    <Spin :spinning="loading">
      <div class="rounded-lg border border-border bg-card p-4 md:p-6">
        <div class="mb-8 flex w-full items-center gap-3">
          <template v-for="(step, index) in stepItems" :key="step.title">
            <button
              type="button"
              class="flex h-10 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 border-b-2 px-2 text-sm transition-colors"
              :class="activeStep === index
                ? 'border-primary text-primary'
                : activeStep > index
                  ? 'border-border text-foreground hover:text-primary'
                  : 'border-border text-muted-foreground hover:text-primary'"
              @click="handleStepChange(index)"
            >
              <span
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs"
                :class="activeStep === index
                  ? 'border-primary bg-primary text-white'
                  : activeStep > index
                    ? 'border-primary text-primary'
                    : 'border-border'"
              >
                {{ index + 1 }}
              </span>
              <span>{{ step.title }}</span>
            </button>
            <span
              v-if="index < stepItems.length - 1"
              class="shrink-0 text-base text-muted-foreground"
              aria-hidden="true"
            >
              &gt;
            </span>
          </template>
        </div>

        <div v-show="activeStep === 0" class="mx-auto min-h-[360px] max-w-5xl">
          <BasicForm />
        </div>

        <div v-show="activeStep === 1" class="min-h-[360px]">
          <ColumnTable v-model="columns" :dict-options="dictOptions" />
        </div>

        <div v-show="activeStep === 2" class="mx-auto min-h-[360px] max-w-5xl">
          <GenerationForm />
          <div v-if="activeCategory === 'sub'" class="mt-5 border-t border-border pt-4">
            <div class="mb-3 flex items-center justify-between">
              <div>
                <div class="font-medium">主子表关系</div>
                <div class="text-sm text-muted-foreground">
                  主字段与子字段完全由下方配置决定，不根据字段名称自动推断。
                </div>
              </div>
              <Button type="primary" @click="addRelation">添加关系</Button>
            </div>
            <Alert
              class="mb-3"
              message="一对多会生成子表列表，一对一会生成单条子表详情；请选择实际数据库关联字段。"
              type="info"
              show-icon
            />
            <ATable
              :columns="relationTableColumns"
              :data-source="relations"
              :pagination="false"
              :row-key="(record: GenTableRelationVO) => String(record.relationId ?? relations.indexOf(record))"
              :scroll="{ x: 1100 }"
              size="small"
              bordered
            >
              <template #bodyCell="{ column, record, index }">
                <Select
                  v-if="column.key === 'masterTableId'"
                  :value="record.masterTableId"
                  :options="tableOptions"
                  class="w-full"
                  show-search
                  option-filter-prop="label"
                  placeholder="选择主表"
                  @change="handleRelationTableChange(record, 'masterTableId', $event)"
                />
                <Select
                  v-else-if="column.key === 'masterColumn'"
                  v-model:value="record.masterColumn"
                  :options="getRelationColumnOptions(record.masterTableId)"
                  class="w-full"
                  show-search
                  option-filter-prop="label"
                  placeholder="选择主字段"
                  @dropdown-visible-change="ensureRelationColumns(record.masterTableId)"
                />
                <Select
                  v-else-if="column.key === 'subTableId'"
                  :value="record.subTableId"
                  :options="tableOptions"
                  class="w-full"
                  show-search
                  option-filter-prop="label"
                  placeholder="选择子表"
                  @change="handleRelationTableChange(record, 'subTableId', $event)"
                />
                <Select
                  v-else-if="column.key === 'subColumn'"
                  v-model:value="record.subColumn"
                  :options="getRelationColumnOptions(record.subTableId)"
                  class="w-full"
                  show-search
                  option-filter-prop="label"
                  placeholder="选择子字段"
                  @dropdown-visible-change="ensureRelationColumns(record.subTableId)"
                />
                <Select
                  v-else-if="column.key === 'relationType'"
                  v-model:value="record.relationType"
                  :options="relationTypeOptions"
                  class="w-full"
                />
                <Button
                  v-else-if="column.key === 'action'"
                  type="link"
                  size="small"
                  danger
                  @click="relations.splice(index, 1)"
                >
                  删除
                </Button>
              </template>
            </ATable>
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-2 border-t border-border pt-4">
          <Button :disabled="activeStep === 0" @click="handlePrevious">
            上一步
          </Button>
          <Button
            type="primary"
            :disabled="activeStep === stepItems.length - 1"
            @click="handleNext"
          >
            下一步
          </Button>
          <Button
            v-access:code="['tool:gen:edit']"
            type="primary"
            :loading="saving"
            @click="handleSave"
          >
            保存
          </Button>
        </div>
      </div>
    </Spin>
  </Page>
</template>
