<script setup lang="ts">
import type { SystemApiDebugResponse } from '../response';

import { computed, ref } from 'vue';

import { Alert, Descriptions, DescriptionsItem, Empty, TabPane, Tabs, Tag } from 'antdv-next';

const props = defineProps<{ response: SystemApiDebugResponse }>();
const activeTab = ref('body');

const headerEntries = computed(() => Object.entries(props.response.headers));
const parsedJson = computed(() => {
  if (!props.response.body.trim()) return { value: undefined };
  try {
    return { value: JSON.parse(props.response.body) };
  } catch (error) {
    return {
      error: (error as Error).message,
      value: undefined,
    };
  }
});
const isBinary = computed(() => {
  const type = props.response.contentType.toLowerCase();
  return (
    type.includes('application/octet-stream') ||
    /^(audio|image|video)\//.test(type) ||
    type.includes('application/pdf') ||
    type.includes('application/zip')
  );
});
const formattedJson = computed(() =>
  parsedJson.value.value === undefined
    ? ''
    : JSON.stringify(parsedJson.value.value, null, 2),
);

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const highlightedJson = computed(() => {
  const source = formattedJson.value;
  if (!source) return '';
  const tokenPattern = /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;
  let result = '';
  let cursor = 0;
  for (const match of source.matchAll(tokenPattern)) {
    const index = match.index || 0;
    const token = match[0];
    result += escapeHtml(source.slice(cursor, index));
    const className = token.startsWith('"')
      ? token.trimEnd().endsWith(':')
        ? 'json-key'
        : 'json-string'
      : /^(true|false)$/.test(token)
        ? 'json-boolean'
        : token === 'null'
          ? 'json-null'
          : 'json-number';
    result += `<span class="${className}">${escapeHtml(token)}</span>`;
    cursor = index + token.length;
  }
  return result + escapeHtml(source.slice(cursor));
});

function formatSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
</script>

<template>
  <div class="api-response-viewer">
    <Descriptions :column="4" size="small">
      <DescriptionsItem label="状态">
        <Tag :color="response.ok ? 'success' : 'error'">
          {{ response.status || '请求失败' }}
        </Tag>
        <span v-if="response.businessCode !== undefined">
          业务码 {{ response.businessCode }}
        </span>
      </DescriptionsItem>
      <DescriptionsItem label="耗时">{{ Math.round(response.duration) }} ms</DescriptionsItem>
      <DescriptionsItem label="大小">{{ formatSize(response.size) }}</DescriptionsItem>
      <DescriptionsItem label="结果">{{ response.ok ? '成功' : '失败' }}</DescriptionsItem>
    </Descriptions>

    <Alert
      v-if="response.error"
      :message="response.error"
      class="mt-3"
      show-icon
      type="error"
    />
    <Alert
      v-if="parsedJson.error && response.contentType.includes('json')"
      :message="`响应声明为 JSON，但解析失败：${parsedJson.error}`"
      class="mt-3"
      show-icon
      type="warning"
    />

    <Tabs v-model:active-key="activeTab" class="mt-2" size="small">
      <TabPane key="body" tab="响应内容">
        <Empty v-if="!response.body && !response.error" description="空响应" />
        <Alert
          v-else-if="isBinary"
          :message="`二进制响应（${response.contentType}），不提供文本预览`"
          show-icon
          type="info"
        />
        <pre
          v-else-if="formattedJson"
          class="response-code json-response"
          v-html="highlightedJson"
        ></pre>
        <pre v-else-if="response.body" class="response-code">{{ response.body }}</pre>
      </TabPane>
      <TabPane key="headers" :tab="`响应头 (${headerEntries.length})`">
        <Empty v-if="!headerEntries.length" description="无可见响应头" />
        <div v-else class="response-headers">
          <div v-for="[name, value] in headerEntries" :key="name" class="response-header-row">
            <span class="response-header-name">{{ name }}</span>
            <span>{{ value }}</span>
          </div>
        </div>
      </TabPane>
    </Tabs>
  </div>
</template>

<style scoped>
.response-code {
  max-height: 360px;
  padding: 12px;
  margin: 0;
  overflow: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: hsl(var(--muted));
  border-radius: 6px;
}

.response-header-row {
  display: grid;
  grid-template-columns: minmax(140px, 220px) 1fr;
  gap: 12px;
  padding: 6px 0;
  font-size: 12px;
  overflow-wrap: anywhere;
  border-bottom: 1px solid hsl(var(--border));
}

.response-header-name {
  font-weight: 600;
}

.json-response :deep(.json-key) {
  color: #7c3aed;
}

.json-response :deep(.json-string) {
  color: #15803d;
}

.json-response :deep(.json-number) {
  color: #0369a1;
}

.json-response :deep(.json-boolean) {
  color: #c2410c;
}

.json-response :deep(.json-null) {
  color: #71717a;
}
</style>
