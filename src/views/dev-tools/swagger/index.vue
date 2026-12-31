<script setup lang="ts">
import type { SysApiVO } from '#/api/system/api';
import type { OpenApiDocument, SystemApiItem } from './openapi';

import { ref, shallowRef } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Alert, Button, message, Tag } from 'antdv-next';

import {
  getSystemApiDebugPageApi,
  getSystemApiOpenApiDocumentApi,
  refreshSystemApi,
} from '#/api/development-tools/system-api';
import { useVbenModal } from '@vben/common-ui';
import { useVbenVxeGrid } from '#/adapter/vxe-table';

import ApiTestModal from './components/ApiTestModal.vue';
import { gridOptions, groupOptions, methodColors, searchFormSchema } from './data';
import { toSystemApiItem } from './openapi';

defineOptions({ name: 'DevToolsSystemApi' });

const source = shallowRef<SystemApiItem[]>([]);
const swaggerDocument = shallowRef<OpenApiDocument>();
const loaded = ref(false);
const sourceError = ref('');
const documentError = ref('');
let sourcePromise: Promise<void> | undefined;

const [TestModal, testModalApi] = useVbenModal({
  connectedComponent: ApiTestModal,
});

const [Grid, gridApi] = useVbenVxeGrid<SystemApiItem>({
  tableTitle: '系统接口',
  formOptions: {
    schema: searchFormSchema,
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  },
  gridOptions: {
    ...gridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          await ensureSource();
          const keyword = String(formValues.keyword || '').trim().toLowerCase();
          const filtered = source.value.filter((item) => {
            if (formValues.group && item.group !== formValues.group) return false;
            if (formValues.method && item.method !== formValues.method) return false;
            if (!keyword) return true;
            return [item.name, item.path, item.handle, item.description, item.group, item.method]
              .filter(Boolean)
              .some((value) => String(value).toLowerCase().includes(keyword));
          });
          const start = (page.currentPage - 1) * page.pageSize;
          return {
            list: filtered.slice(start, start + page.pageSize),
            count: filtered.length,
          };
        },
      },
    },
  },
});

async function loadSource() {
  sourceError.value = '';
  documentError.value = '';
  const [apiResult, documentResult] = await Promise.allSettled([
    getSystemApiDebugPageApi({ pageIndex: 1, pageSize: 10_000 }),
    getSystemApiOpenApiDocumentApi(),
  ]);

  if (documentResult.status === 'fulfilled') {
    swaggerDocument.value = documentResult.value;
  } else {
    swaggerDocument.value = undefined;
    documentError.value = `Swagger 文档读取失败：${documentResult.reason?.message || documentResult.reason}`;
  }

  if (apiResult.status === 'rejected') {
    source.value = [];
    groupOptions.value = [];
    sourceError.value = `接口列表读取失败：${apiResult.reason?.message || apiResult.reason}`;
    loaded.value = false;
    return;
  }

  const rows = (apiResult.value.list || []) as SysApiVO[];
  source.value = rows.map((row) => toSystemApiItem(row, swaggerDocument.value));
  groupOptions.value = [...new Set(source.value.map((item) => item.group))]
    .sort((a, b) => a.localeCompare(b, 'zh-CN'))
    .map((value) => ({ label: value, value }));
  loaded.value = true;
}

async function ensureSource() {
  if (loaded.value) return;
  if (!sourcePromise) {
    sourcePromise = loadSource().finally(() => {
      sourcePromise = undefined;
    });
  }
  await sourcePromise;
}

async function refresh() {
  loaded.value = false;
  try {
    await refreshSystemApi();
    message.success('接口刷新成功');
  } catch {
    loaded.value = true;
    return;
  }
  await gridApi.query();
}

function handleTest(row: SystemApiItem) {
  testModalApi.setData({ document: swaggerDocument.value, item: row });
  testModalApi.open();
}
</script>

<template>
  <Page auto-content-height content-class="flex flex-col">
    <Alert
      v-if="sourceError"
      :message="sourceError"
      class="mb-3"
      show-icon
      type="error"
      action
    >
      <template #action><Button size="small" @click="refresh">重试</Button></template>
    </Alert>
    <Alert
      v-else-if="documentError"
      :message="documentError"
      class="mb-3"
      show-icon
      type="warning"
    />
    <Grid>
      <template #toolbar-actions>
        <Button :loading="!loaded" @click="refresh">
          <template #icon><IconifyIcon icon="ep:refresh" /></template>
          刷新接口
        </Button>
      </template>
      <template #name="{ row }">
        <div class="flex items-center gap-2">
          <span>{{ row.name }}</span>
          <Tag v-if="!row.hasOpenApi" color="warning">无 Schema</Tag>
        </div>
      </template>
      <template #method="{ row }">
        <Tag :color="methodColors[row.method] || 'default'">{{ row.method }}</Tag>
      </template>
      <template #path="{ row }">
        <span class="api-path">{{ row.path }}</span>
      </template>
      <template #action="{ row }">
        <Button size="small" type="link" @click="handleTest(row)">
          <template #icon><IconifyIcon icon="ep:video-play" /></template>
          测试
        </Button>
      </template>
    </Grid>
    <TestModal />
  </Page>
</template>

<style scoped>
.api-path {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  overflow-wrap: anywhere;
}
</style>
