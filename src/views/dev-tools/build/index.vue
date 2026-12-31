<script setup lang="ts">
import type { Id } from '#/api/types';
import type {
  FormDesignerPageReqVO,
  FormDesignerVO,
} from '#/api/infra/form-designer';

import { nextTick, onActivated, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { Button, message, Popconfirm } from 'antdv-next';
import { useRouter } from 'vue-router';

import {
  deleteFormDesignerApi,
  getFormDesignerApi,
  getFormDesignerPageApi,
} from '#/api/infra/form-designer';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import DetailPreview from './components/detail-preview.vue';
import {
  formDesignerGridOptions,
  formDesignerSearchFormOptions,
} from './data';

defineOptions({ name: 'InfraFormDesignerManage' });

const router = useRouter();
const previewRef = ref<InstanceType<typeof DetailPreview>>();

const [Grid, gridApi] = useVbenVxeGrid<FormDesignerVO>({
  tableTitle: '表单构建',
  formOptions: formDesignerSearchFormOptions,
  gridOptions: {
    ...formDesignerGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          const params: FormDesignerPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const { count, list } = await getFormDesignerPageApi(params);
          return { list: list ?? [], count: count ?? 0 };
        },
      },
    },
  },
});

onActivated(async () => {
  await nextTick();
  gridApi.query();
});

function openDesigner(type: 'copy' | 'create' | 'update', id?: Id) {
  router.push({
    path: '/dev-tools/build/designer',
    query: {
      type,
      ...(id === undefined ? {} : { id: String(id) }),
    },
  });
}

async function handlePreview(id: Id) {
  const data = await getFormDesignerApi(id);
  previewRef.value?.open(data);
}

async function handleDelete(id: Id) {
  await deleteFormDesignerApi([id]);
  message.success('删除成功');
  gridApi.query();
}
</script>

<template>
  <Page auto-content-height content-class="flex flex-col">
    <Grid>
      <template #toolbar-tools>
        <Button
          v-access:code="['infra:formDesigner:add']"
          type="primary"
          @click="openDesigner('create')"
        >
          新增
        </Button>
      </template>


      <template #action="{ row }">
        <Button
          v-access:code="['infra:formDesigner:edit']"
          type="link"
          size="small"
          @click="openDesigner('update', row.formId)"
        >
          编辑
        </Button>
        <Button
          v-access:code="['infra:formDesigner:add']"
          type="link"
          size="small"
          @click="openDesigner('copy', row.formId)"
        >
          复制
        </Button>
        <Button
          v-access:code="['infra:formDesigner:preview']"
          type="link"
          size="small"
          @click="handlePreview(row.formId)"
        >
          预览
        </Button>
        <Popconfirm
          title="确认删除该表单吗？"
          @confirm="handleDelete(row.formId)"
        >
          <Button
            v-access:code="['infra:formDesigner:remove']"
            type="link"
            size="small"
            danger
          >
            删除
          </Button>
        </Popconfirm>
      </template>
    </Grid>
    <DetailPreview ref="previewRef" />
  </Page>
</template>
