<script setup lang="ts">
import type {
  SysDictDataPageReqVO,
  SysDictDataVO,
  SysDictTypePageReqVO,
  SysDictTypeVO,
} from '#/api/system/dict';

import { computed, nextTick, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';
import { Button, message, Popconfirm, Tag } from 'antdv-next';

import {
  deleteDictDataApi,
  deleteDictTypeApi,
  getDictDataPageApi,
  getDictTypePageApi,
} from '#/api/system/dict';
import { clearDictCache, dictTagColor, useDict } from '#/hooks/useDict';

import DictDataForm from './components/DictDataForm.vue';
import DictTypeForm from './components/DictTypeForm.vue';
import {
  dataGridOptions,
  getDataSearchFormOptions,
  typeGridOptions,
  typeSearchFormOptions,
} from './data';

defineOptions({ name: 'Dict' });

const route = useRoute();
const { sys_common_status } = useDict('sys_common_status');
const dataFormRef = ref<InstanceType<typeof DictDataForm>>();
const typeFormRef = ref<InstanceType<typeof DictTypeForm>>();

// ==================== 左侧：字典类型表格 ====================
const typeList = ref<SysDictTypeVO[]>([]);
const selectedTypeId = ref<string>('');
// 门控右侧 Grid 挂载：须先完成类型首查并选中默认类型，否则 autoLoad 首次查询无类型过滤
const ready = ref(false);
// ?dictType=xxx 深链接预选仅生效一次，避免刷新时覆盖用户后续选择
let routeDictTypeApplied = false;

const selectedType = computed(() =>
  typeList.value.find((item) => item.id === selectedTypeId.value),
);

const hasSelectedTypes = ref(false);

function handleTypeSelectionChange() {
  hasSelectedTypes.value =
    typeGridApi.grid.getCheckboxRecords().length > 0;
}

const [TypeGrid, typeGridApi] = useVbenVxeGrid<SysDictTypeVO>({
  tableTitle: '字典类型列表',
  gridOptions: {
    ...typeGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          hasSelectedTypes.value = false;
          const params: SysDictTypePageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getDictTypePageApi(params);
          const list = res.list ?? [];
          typeList.value = list;
          // 选中决策：保留当前选中 > 深链接预选 > 默认第一行 > 空
          let targetId = '';
          if (
            selectedTypeId.value &&
            list.some((item) => item.id === selectedTypeId.value)
          ) {
            targetId = selectedTypeId.value;
          } else if (!routeDictTypeApplied) {
            routeDictTypeApplied = true;
            const routeDictType = String(route.query.dictType ?? '');
            if (routeDictType) {
              targetId =
                list.find((item) => item.dictType === routeDictType)?.id ?? '';
            }
          }
          if (!targetId) targetId = list[0]?.id ?? '';
          selectedTypeId.value = targetId;
          // 首查完成后放行右侧 DataGrid
          ready.value = true;
          // vben 关闭了 vxe autoLoad 并以 api.commitProxy 触发查询，不会派发 proxy-query
          // 事件，统一在查询回调内恢复选中行高亮（重试兜底，等待 vxe 行渲染完成）
          highlightSelectedTypeRow();
          return { count: res.count ?? 0, list };
        },
      },
    },
  },
  gridEvents: {
    cellClick: ({ row }: { row: SysDictTypeVO }) => {
      handleTypeSelect(row);
    },
    checkboxChange: handleTypeSelectionChange,
    checkboxAll: handleTypeSelectionChange,
  },
  formOptions: typeSearchFormOptions,
});

function handleTypeSelect(row: SysDictTypeVO) {
  if (!row.id) return;
  selectedTypeId.value = row.id;
  typeGridApi.grid.setCurrentRow(row);
}

// 查询回调触发时 vxe 行可能尚未渲染完成，校验高亮是否生效并重试
function highlightSelectedTypeRow(retries = 10) {
  nextTick(() => {
    const grid = typeGridApi.grid;
    if (typeof grid?.setCurrentRow !== 'function') return;
    const row = typeList.value.find(
      (item) => item.id === selectedTypeId.value,
    );
    if (!row) return;
    grid.setCurrentRow(row);
    const el = grid.$el as HTMLElement | undefined;
    if (!el?.querySelector('tr.row--current') && retries > 0) {
      window.setTimeout(() => highlightSelectedTypeRow(retries - 1), 50);
    }
  });
}

// 切换字典类型：重置右侧搜索条件（含已提交值），query() 会将分页重置到第 1 页
watch(selectedTypeId, () => {
  if (!ready.value) return;
  // DataGrid 首次挂载完成前 formApi 尚未注入；autoLoad 本身是干净查询，无需重置
  const formApi = gridApi.formApi;
  if (typeof formApi?.resetForm !== 'function') return;
  formApi.resetForm();
  formApi.setLatestSubmissionValues?.(null);
  requestDataQuery();
});

// ==================== 右侧：字典数据表格 ====================
// 请求竞态守卫：切换类型后旧响应不得覆盖当前选中类型的数据
let dataReqSeq = 0;
// vxe commitProxy 在加载中会静默丢弃新提交，用队列在完成后补发
let dataInflight = false;
let dataRequery = false;
let lastData: { count: number; list: SysDictDataVO[] } = {
  count: 0,
  list: [],
};

function requestDataQuery() {
  if (!ready.value) return;
  if (dataInflight) {
    dataRequery = true;
    return;
  }
  gridApi.query();
}

const hasSelectedData = ref(false);

function handleDataSelectionChange() {
  hasSelectedData.value = dataGridApi.grid.getCheckboxRecords().length > 0;
}

const [DataGrid, dataGridApi] = useVbenVxeGrid<SysDictDataVO>({
  tableTitle: '字典数据列表',
  gridOptions: {
    ...dataGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          hasSelectedData.value = false;
          const seq = ++dataReqSeq;
          dataInflight = true;
          try {
            const params: SysDictDataPageReqVO = {
              pageIndex: page.currentPage,
              pageSize: page.pageSize,
              ...formValues,
            };
            // 始终以左侧当前选中类型为准，杜绝关联到错误字典类型
            params.dictType = selectedType.value?.dictType ?? '';
            if (!params.dictType) {
              lastData = { count: 0, list: [] };
              return lastData;
            }
            const res = await getDictDataPageApi(params);
            // 过期响应（快速切换类型）丢弃，返回最近一次有效数据
            if (seq !== dataReqSeq) return lastData;
            lastData = { count: res.count ?? 0, list: res.list ?? [] };
            return lastData;
          } catch (error) {
            if (seq !== dataReqSeq) return lastData;
            throw error;
          } finally {
            dataInflight = false;
            // 加载期间被吞掉的查询（快速切换类型），完成后补发
            if (dataRequery) {
              dataRequery = false;
              dataGridApi.query();
            }
          }
        },
      },
    },
  },
  gridEvents: {
    checkboxChange: handleDataSelectionChange,
    checkboxAll: handleDataSelectionChange,
  },
  formOptions: getDataSearchFormOptions(sys_common_status),
});
const gridApi = dataGridApi;

// ==================== 字典类型编辑弹窗 ====================
function handleTypeAdd() {
  typeFormRef.value?.open();
}

function handleTypeEdit(row: SysDictTypeVO) {
  typeFormRef.value?.open(row);
}

async function handleTypeDelete(rows: SysDictTypeVO[]) {
  try {
    // 后端会校验关联字典数据并返回明确错误，由拦截器统一提示
    await deleteDictTypeApi(rows.map((row) => row.id!));
  } catch {
    return;
  }
  message.success('删除成功');
  rows.forEach((row) => clearDictCache(row.dictType));
  // 删除的可能是当前选中项，查询回调内会回退选中第一行并触发右侧刷新
  await typeGridApi.query();
}

async function handleTypeBatchDelete() {
  const rows = typeGridApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleTypeDelete(rows);
}

// ==================== 字典数据编辑弹窗 ====================
function handleDataAdd() {
  if (!selectedType.value) {
    message.warning('请先选择字典类型');
    return;
  }
  dataFormRef.value?.open(selectedType.value.dictType ?? '');
}

function handleDataEdit(row: SysDictDataVO) {
  dataFormRef.value?.open(selectedType.value?.dictType ?? '', row);
}

async function handleDataDelete(ids: string[]) {
  await deleteDictDataApi(ids);
  message.success('删除成功');
  clearDictCache(selectedType.value?.dictType);
  dataGridApi.query();
}

function handleDataBatchDelete() {
  const selected = dataGridApi.grid.getCheckboxRecords();
  if (selected.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  handleDataDelete(selected.map((item: SysDictDataVO) => item.dictCode!));
}
</script>

<template>
  <Page auto-content-height>
    <div class="flex h-full gap-4">
      <!-- 左侧：字典类型管理 -->
      <div class="flex h-full min-w-0 flex-1 flex-col">
        <div class="dict-type-panel min-h-0 flex-1">
          <TypeGrid>
            <template #toolbar-tools>
              <Button
                v-access:code="['system:dict:create']"
                type="primary"
                @click="handleTypeAdd"
              >
                新增
              </Button>
              <Popconfirm title="确认删除选中项吗？" @confirm="handleTypeBatchDelete">
                <Button
                  v-access:code="['system:dict:delete']"
                  class="ml-2"
                  danger
                  :disabled="!hasSelectedTypes"
                >
                  批量删除
                </Button>
              </Popconfirm>
            </template>
            <template #action="{ row }">
              <Button
                v-access:code="['system:dict:update']"
                type="link"
                size="small"
                @click="handleTypeEdit(row)"
              >
                <template #icon><IconifyIcon icon="ep:edit" /></template>
                编辑
              </Button>
              <Popconfirm
                title="确认删除该字典类型吗？"
                @confirm="handleTypeDelete([row])"
              >
                <Button
                  v-access:code="['system:dict:delete']"
                  type="link"
                  size="small"
                  danger
                >
                  <template #icon><IconifyIcon icon="ep:delete" /></template>
                  删除
                </Button>
              </Popconfirm>
            </template>
          </TypeGrid>
        </div>
      </div>

      <!-- 右侧：字典数据管理 -->
      <div class="flex h-full min-w-0 flex-1 flex-col">
        <div class="min-h-0 flex-1">
          <DataGrid v-if="ready">
            <template #toolbar-tools>
              <Button
                v-access:code="['system:dict:create']"
                type="primary"
                @click="handleDataAdd"
              >
                新增
              </Button>
              <Popconfirm title="确认删除选中项吗？" @confirm="handleDataBatchDelete">
                <Button
                  v-access:code="['system:dict:delete']"
                  class="ml-2"
                  danger
                  :disabled="!hasSelectedData"
                >
                  批量删除
                </Button>
              </Popconfirm>
            </template>
            <template #colorType="{ row }">
              <Tag :color="dictTagColor(row.colorType, row.cssClass)">
                {{ row.dictLabel }}
              </Tag>
            </template>
            <template #action="{ row }">
              <Button
                v-access:code="['system:dict:update']"
                type="link"
                size="small"
                @click="handleDataEdit(row)"
              >
                <template #icon><IconifyIcon icon="ep:edit" /></template>
                编辑
              </Button>
              <Popconfirm
                title="确认删除该条数据吗？"
                @confirm="handleDataDelete([row.dictCode!])"
              >
                <Button
                  v-access:code="['system:dict:delete']"
                  type="link"
                  size="small"
                  danger
                >
                  <template #icon><IconifyIcon icon="ep:delete" /></template>
                  删除
                </Button>
              </Popconfirm>
            </template>
          </DataGrid>
        </div>
      </div>
    </div>

    <DictTypeForm ref="typeFormRef" @success="typeGridApi.query()" />
    <DictDataForm ref="dataFormRef" @success="dataGridApi.query()" />
  </Page>
</template>

<style scoped>
.dict-type-panel :deep(.vxe-grid) {
  --vxe-ui-table-row-current-background-color: hsl(var(--primary) / 15%);
  --vxe-ui-table-row-hover-current-background-color: hsl(var(--primary) / 20%);
}
</style>
