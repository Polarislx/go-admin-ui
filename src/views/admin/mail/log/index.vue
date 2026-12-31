<script setup lang="ts">
import type { MailLogPageReqVO, MailLogVO } from '#/api/system/mail';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, Tag } from 'antdv-next';

import { getMailLogPageApi } from '#/api/system/mail';
import { useVbenVxeGrid } from '#/adapter/vxe-table';

import MailLogDetail from './components/MailLogDetail.vue';
import {
  gridOptions as mailLogGridOptions,
  searchFormOptions as mailLogSearchFormOptions,
} from './data';
import { formatRecipients, getSendStatusColor, getSendStatusLabel } from './utils';

defineOptions({ name: 'MailLogManage' });

const mailLogDetailRef = ref<InstanceType<typeof MailLogDetail>>();

const [Grid] = useVbenVxeGrid<MailLogVO>({
  tableTitle: '邮件发送日志',
  formOptions: mailLogSearchFormOptions,
  gridOptions: {
    ...mailLogGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          const { sendTimeRange, ...rest } = formValues;
          const params: MailLogPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...rest,
          };
          if (Array.isArray(sendTimeRange) && sendTimeRange.length === 2) {
            params.beginTime = `${sendTimeRange[0]} 00:00:00`;
            params.endTime = `${sendTimeRange[1]} 23:59:59`;
          }
          const res = await getMailLogPageApi(params);
          return { list: res.list ?? [], count: res.count ?? 0 };
        },
      },
    },
  },
});

function handleDetail(row: MailLogVO) {
  mailLogDetailRef.value?.open(row);
}
</script>

<template>
  <Page>
    <Grid v-access:code="['system:mail-log:query']">
      <template #toMail="{ row }">
        {{ formatRecipients(row.toMail) }}
      </template>
      <template #sendStatus="{ row }">
        <Tag :color="getSendStatusColor(row.sendStatus)">
          {{ getSendStatusLabel(row.sendStatus) }}
        </Tag>
      </template>
      <template #resultUncertain="{ row }">
        <Tag v-if="row.resultUncertain" color="warning">结果不明确</Tag>
        <span v-else class="text-muted-foreground">结果明确</span>
      </template>
      <template #action="{ row }">
        <Button
          v-access:code="['system:mail-log:detail']"
          type="link"
          size="small"
          @click="handleDetail(row)"
        >
          <template #icon><IconifyIcon icon="ep:view" /></template>
          详情
        </Button>
      </template>
    </Grid>

    <MailLogDetail ref="mailLogDetailRef" />
  </Page>
</template>
