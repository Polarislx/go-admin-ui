<script setup lang="ts">
import type { SysOperaLogVO } from '#/api/system/operate-log';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Tag } from 'antdv-next';

import { dictLabel, useDict } from '#/hooks/useDict';

const { sys_common_status } = useDict('sys_common_status');

const detail = ref<SysOperaLogVO>({});

const [DetailModal, detailModalApi] = useVbenModal({
  onConfirm: () => {
    detailModalApi.close();
  },
});

function open(row: SysOperaLogVO) {
  detail.value = row;
  detailModalApi.setState({ title: '操作日志详情' });
  detailModalApi.open();
}

defineExpose({ open });
</script>

<template>
  <DetailModal>
    <Descriptions :column="2" bordered>
      <DescriptionsItem label="请求地址" :span="2">
        {{ detail.operUrl }}
      </DescriptionsItem>
      <DescriptionsItem label="登录信息">
        {{ detail.operName }} / {{ detail.operIp }} / {{ detail.operLocation || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="请求方式">
        {{ detail.requestMethod }}
      </DescriptionsItem>
      <DescriptionsItem label="耗时">
        {{ detail.latencyTime || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="操作时间">
        {{ detail.operTime || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="模块">
        {{ detail.title || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="操作状态">
        <Tag :color="Number(detail.status) === 0 ? 'green' : 'red'">
          {{ dictLabel(sys_common_status, detail.status) }}
        </Tag>
      </DescriptionsItem>
      <DescriptionsItem label="请求参数" :span="2">
        <pre class="log-payload">{{ detail.operParam || '-' }}</pre>
      </DescriptionsItem>
      <DescriptionsItem label="返回结果" :span="2">
        <pre class="log-payload">{{ detail.jsonResult || '-' }}</pre>
      </DescriptionsItem>
    </Descriptions>
  </DetailModal>
</template>

<style scoped>
.log-payload {
  margin: 0;
  max-height: 160px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
</style>
