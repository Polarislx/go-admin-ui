<script setup lang="ts">
import type { SysJobPageReqVO, SysJobVO } from '#/api/infra/job';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Modal as AModal, Popconfirm, Popover } from 'antdv-next';

import {
  deleteJobApi,
  getJobPageApi,
  removeJobApi,
  startJobApi,
} from '#/api/infra/job';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { dictLabel, useDict } from '#/hooks/useDict';

import JobForm from './components/JobForm.vue';
import { getJobSearchFormOptions, jobGridOptions, misfireOptions } from './data';

defineOptions({ name: 'SysJobManage' });

const router = useRouter();

const { sys_job_group, sys_job_status } = useDict('sys_job_group', 'sys_job_status');

// ==================== 表格 ====================
const hasSelectedRows = ref(false);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<SysJobVO>({
  tableTitle: '定时任务列表',
  formOptions: getJobSearchFormOptions(sys_job_group, sys_job_status),
  gridOptions: {
    ...jobGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          hasSelectedRows.value = false;
          const params: SysJobPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getJobPageApi(params);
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

// ==================== 编辑弹窗 ====================
const jobFormRef = ref<InstanceType<typeof JobForm>>();

function handleAdd() {
  jobFormRef.value?.open();
}

function handleEdit(row: SysJobVO) {
  jobFormRef.value?.open(row);
}

async function handleDelete(ids: string[]) {
  await deleteJobApi(ids);
  message.success('删除成功');
  gridApi.query();
}

async function handleBatchDelete() {
  const rows = gridApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleDelete(rows.map((row: SysJobVO) => String(row.jobId)));
}

// ==================== 启动/停止 ====================
async function handleToggle(row: SysJobVO, action: 'start' | 'stop') {
  const isStart = action === 'start';
  const confirmed = await new Promise<boolean>((resolve) => {
    AModal.confirm({
      title: '系统提示',
      content: isStart
        ? `确认启动"${row.jobName}"吗？`
        : `确认停止"${row.jobName}"吗？`,
      onOk: () => resolve(true),
      onCancel: () => resolve(false),
    });
  });
  if (!confirmed) return;

  try {
    const call = isStart ? startJobApi : removeJobApi;
    await call(String(row.jobId));
    message.success(isStart ? '启动成功' : '停止成功');
    gridApi.query();
  } catch {
    // 请求层已提示
  }
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Button v-access:code="['job:sysJob:add']" type="primary" @click="handleAdd">
          新增
        </Button>
        <Popconfirm title="确认删除选中项吗？" @confirm="handleBatchDelete">
          <Button
            v-access:code="['job:sysJob:remove']"
            class="ml-2"
            danger
            :disabled="!hasSelectedRows"
          >
            批量删除
          </Button>
        </Popconfirm>
      </template>
      <template #jobGroup="{ row }">
        {{ dictLabel(sys_job_group, row.jobGroup) }}
      </template>
      <template #invokeTarget="{ row }">
        <Popover trigger="hover" placement="top" :overlay-style="{ width: '320px' }">
          <template #content>
            <p>参数: {{ row.args || '-' }}</p>
            <p>类型: {{ Number(row.jobType) === 1 ? 'API 调用' : '函数调用' }}</p>
            <p>错过策略: {{ misfireOptions.find((o) => o.value === Number(row.misfirePolicy))?.label ?? '-' }}</p>
            <p>并发: {{ Number(row.concurrent) === 0 ? '允许' : '禁止' }}</p>
          </template>
          <span>{{ row.invokeTarget }}</span>
        </Popover>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="router.push('/schedule/log')">
          <template #icon><IconifyIcon icon="ep:document" /></template>
          日志
        </Button>
        <Button v-access:code="['job:sysJob:edit']" type="link" size="small" @click="handleEdit(row)">
          <template #icon><IconifyIcon icon="ep:edit" /></template>
          编辑
        </Button>
        <Button
          v-if="Number(row.entry_id) !== 0 && Number(row.status) !== 1"
          v-access:code="['job:sysJob:remove']"
          type="link"
          size="small"
          @click="handleToggle(row, 'stop')"
        >
          <template #icon><IconifyIcon icon="ep:video-pause" /></template>
          停止
        </Button>
        <Button
          v-else-if="Number(row.entry_id) === 0 && Number(row.status) !== 1"
          v-access:code="['job:sysJob:start']"
          type="link"
          size="small"
          @click="handleToggle(row, 'start')"
        >
          <template #icon><IconifyIcon icon="ep:video-play" /></template>
          启动
        </Button>
        <Popconfirm title="确认删除该任务吗？" @confirm="handleDelete([String(row.jobId)])">
          <Button v-access:code="['job:sysJob:remove']" type="link" size="small" danger>
            <template #icon><IconifyIcon icon="ep:delete" /></template>
            删除
          </Button>
        </Popconfirm>
      </template>
    </Grid>

    <JobForm ref="jobFormRef" @success="gridApi.query()" />
  </Page>
</template>
