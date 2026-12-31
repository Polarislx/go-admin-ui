<script setup lang="ts">
import type { GenTablePageReqVO, GenTableVO } from '#/api/infra/gen';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import { Button, message, Popconfirm, Tag } from 'antdv-next';

import {
  deleteGenTableApi,
  downloadGenTableApi,
  getGenTablePageApi,
  syncGenTableApi,
} from '#/api/infra/gen';
import { useVbenVxeGrid } from '#/adapter/vxe-table';

import { categoryLabel, genGridOptions, genSearchFormOptions } from './data';
import ImportTables from './modules/ImportTables.vue';
import PreviewCode from './modules/PreviewCode.vue';
import SyncResultModal from './modules/SyncResultModal.vue';

defineOptions({ name: 'Gen' });

const router = useRouter();
const importTablesRef = ref<InstanceType<typeof ImportTables>>();
const previewCodeRef = ref<InstanceType<typeof PreviewCode>>();
const syncResultRef = ref<InstanceType<typeof SyncResultModal>>();
const hasSelectedRows = ref(false);
const downloadingId = ref('');
const syncingId = ref('');

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<GenTableVO>({
  tableTitle: '已导入表列表',
  formOptions: genSearchFormOptions,
  gridOptions: {
    ...genGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          hasSelectedRows.value = false;
          const params: GenTablePageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getGenTablePageApi(params);
          return { list: res.list ?? [], count: res.count ?? 0 };
        },
      },
    },
  },
  gridEvents: {
    checkboxChange: handleSelectionChange,
    checkboxAll: handleSelectionChange,
  },
});

function handleEdit(row: GenTableVO) {
  router.push({
    path: '/dev-tools/editTable',
    query: { id: String(row.tableId) },
  });
}

async function handleDelete(ids: string[]) {
  await deleteGenTableApi(ids);
  message.success('删除成功');
  await gridApi.query();
}

async function handleBatchDelete() {
  const rows = gridApi.grid.getCheckboxRecords() as GenTableVO[];
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleDelete(rows.map((row) => String(row.tableId)));
}

async function handleSync(row: GenTableVO) {
  const id = String(row.tableId);
  syncingId.value = id;
  try {
    const result = await syncGenTableApi(id);
    syncResultRef.value?.open(row.tableName ?? id, result);
  } catch {
    // 请求层已提示
  } finally {
    syncingId.value = '';
  }
}

function getDownloadFilename(disposition: string | undefined, tableName?: string) {
  if (disposition) {
    const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1];
    const plain = /filename="?([^";]+)"?/i.exec(disposition)?.[1];
    let filename = plain;
    if (encoded) {
      try {
        filename = decodeURIComponent(encoded.trim());
      } catch {
        filename = encoded.trim();
      }
    }
    if (filename) return filename.replace(/^.*[\\/]/, '');
  }
  return `${tableName || 'codegen'}.zip`;
}

async function handleDownload(row: GenTableVO) {
  const id = String(row.tableId);
  downloadingId.value = id;
  try {
    const response = await downloadGenTableApi(id);
    const disposition =
      response.headers.get?.('content-disposition') ??
      response.headers['content-disposition'];
    const filename = getDownloadFilename(disposition, row.tableName);
    const url = URL.createObjectURL(response.data);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    message.success('代码 ZIP 已开始下载');
  } catch {
    // 请求层已提示
  } finally {
    downloadingId.value = '';
  }
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Button
          v-access:code="['tool:gen:import']"
          type="primary"
          @click="importTablesRef?.open()"
        >
          导入表
        </Button>
        <Popconfirm title="确认删除选中的表配置吗？数据库原表不会被删除。" @confirm="handleBatchDelete">
          <Button
            v-access:code="['tool:gen:remove']"
            class="ml-2"
            danger
            :disabled="!hasSelectedRows"
          >
            批量删除
          </Button>
        </Popconfirm>
      </template>

      <template #tplCategory="{ row }">
        <Tag :color="row.tplCategory === 'tree' ? 'green' : row.tplCategory === 'sub' ? 'purple' : 'blue'">
          {{ categoryLabel(row.tplCategory) }}
        </Tag>
      </template>

      <template #action="{ row }">
        <Button v-access:code="['tool:gen:edit']" type="link" size="small" @click="handleEdit(row)">
          编辑
        </Button>
        <Popconfirm title="确认按数据库结构同步字段配置吗？" @confirm="handleSync(row)">
          <Button
            v-access:code="['tool:gen:sync']"
            type="link"
            size="small"
            :loading="syncingId === String(row.tableId)"
          >
            同步
          </Button>
        </Popconfirm>
        <Button
          v-access:code="['tool:gen:preview']"
          type="link"
          size="small"
          @click="previewCodeRef?.open(String(row.tableId), row.tableName ?? '')"
        >
          预览
        </Button>
        <Button
          v-access:code="['tool:gen:download']"
          type="link"
          size="small"
          :loading="downloadingId === String(row.tableId)"
          @click="handleDownload(row)"
        >
          下载
        </Button>
        <Popconfirm title="确认删除该表配置吗？数据库原表不会被删除。" @confirm="handleDelete([String(row.tableId)])">
          <Button v-access:code="['tool:gen:remove']" type="link" size="small" danger>
            删除
          </Button>
        </Popconfirm>
      </template>
    </Grid>

    <ImportTables ref="importTablesRef" @success="gridApi.query()" />
    <PreviewCode ref="previewCodeRef" />
    <SyncResultModal ref="syncResultRef" />
  </Page>
</template>
