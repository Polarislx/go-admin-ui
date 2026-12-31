<script setup lang="ts">
import type { MailLogVO } from '#/api/system/mail';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, Descriptions, DescriptionsItem, Tag } from 'antdv-next';

import { getMailLogApi } from '#/api/system/mail';

import { sanitizeMailHtml } from '../../utils';
import { detailTextFieldGroups } from '../data';
import {
  formatRecipients,
  getSendStatusColor,
  getSendStatusLabel,
} from '../utils';

const detail = ref<MailLogVO | null>(null);
const sanitizedDetailContent = computed(() =>
  sanitizeMailHtml(detail.value?.templateContent),
);

const [DetailModal, detailModalApi] = useVbenModal({
  class: 'w-[960px]',
  footer: false,
});

async function open(row: MailLogVO) {
  detail.value = null;
  detailModalApi.setState({ title: '邮件发送日志详情', loading: true });
  detailModalApi.open();
  try {
    detail.value = await getMailLogApi(row.id);
  } finally {
    detailModalApi.setState({ loading: false });
  }
}

defineExpose({ open });
</script>

<template>
  <DetailModal>
    <div v-if="detail" class="space-y-4 p-2">
      <Alert
        v-if="detail.resultUncertain"
        message="结果不明确，禁止自动重发"
        description="邮件可能已被 SMTP 服务器接收，请人工核实实际投递结果，避免重复发送。"
        type="warning"
        show-icon
      />
      <Descriptions :column="2" bordered size="small">
        <DescriptionsItem label="日志编号" :span="2">
          {{ detail.id }}
        </DescriptionsItem>
        <DescriptionsItem label="发送状态">
          <Tag :color="getSendStatusColor(detail.sendStatus)">
            {{ getSendStatusLabel(detail.sendStatus) }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="发送时间">
          {{ detail.sendTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="收件邮箱" :span="2">
          {{ formatRecipients(detail.toMail) }}
        </DescriptionsItem>
        <DescriptionsItem label="抄送邮箱" :span="2">
          {{ formatRecipients(detail.ccMail) }}
        </DescriptionsItem>
        <DescriptionsItem label="密送邮箱" :span="2">
          {{ formatRecipients(detail.bccMail) }}
        </DescriptionsItem>
        <DescriptionsItem
          v-for="item in detailTextFieldGroups.account"
          :key="item.field"
          :label="item.label"
        >
          {{ detail[item.field] || '-' }}
        </DescriptionsItem>
        <DescriptionsItem
          v-for="item in detailTextFieldGroups.template"
          :key="item.field"
          :label="item.label"
        >
          {{ detail[item.field] || '-' }}
        </DescriptionsItem>
        <DescriptionsItem
          v-for="item in detailTextFieldGroups.templateInfo"
          :key="item.field"
          :label="item.label"
          :span="item.span"
        >
          {{ detail[item.field] || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="Message-ID" :span="2">
          <span class="break-all">{{ detail.sendMessageId || '-' }}</span>
        </DescriptionsItem>
        <DescriptionsItem label="重试次数">
          {{ detail.attemptCount ?? 0 }}
        </DescriptionsItem>
        <DescriptionsItem label="结果是否不明确">
          <Tag :color="detail.resultUncertain ? 'warning' : 'green'">
            {{ detail.resultUncertain ? '是，禁止自动重发' : '否' }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="用户 ID">
          {{ detail.userId || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="用户类型">
          {{ detail.userType ?? '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="创建时间" :span="2">
          {{ detail.createTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="模板参数" :span="2">
          <pre class="log-payload">{{ detail.templateParams || '-' }}</pre>
        </DescriptionsItem>
        <DescriptionsItem label="发送异常" :span="2">
          <pre class="log-payload exception">{{ detail.sendException || '-' }}</pre>
        </DescriptionsItem>
        <DescriptionsItem label="邮件正文" :span="2">
          <div class="mail-html" v-html="sanitizedDetailContent"></div>
        </DescriptionsItem>
      </Descriptions>
    </div>
  </DetailModal>
</template>

<style scoped>
.log-payload {
  margin: 0;
  max-height: 220px;
  overflow: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.exception {
  color: hsl(var(--destructive));
}

.mail-html {
  max-height: 520px;
  overflow: auto;
  overflow-wrap: anywhere;
  line-height: 1.7;
}

.mail-html :deep(img) {
  max-width: 100%;
  height: auto;
}
</style>
