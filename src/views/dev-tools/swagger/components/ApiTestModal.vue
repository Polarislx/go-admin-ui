<script setup lang="ts">
import type {
  OpenApiDocument,
  ParameterLocation,
  SystemApiItem,
} from '../openapi';
import type { SystemApiDebugResponse } from '../response';

import { computed, ref, shallowRef } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, Divider, Empty, Spin, TabPane, Tabs, Tag, message } from 'antdv-next';

import { sendSystemApiDebugRequest } from '#/api/development-tools/system-api';

import {
  createInitialValue,
  createParameterValues,
  createSystemApiDefinition,
} from '../openapi';
import { buildSystemApiRequest } from '../request';
import { createHttpResponse, createRequestErrorResponse } from '../response';
import { methodColors } from '../data';
import ApiRequestBody from './ApiRequestBody.vue';
import ApiRequestParams from './ApiRequestParams.vue';
import ApiResponseViewer from './ApiResponseViewer.vue';

const definition = shallowRef<ReturnType<typeof createSystemApiDefinition>>();
const parameterValues = ref<Record<ParameterLocation, Record<string, any>>>({
  cookie: {},
  header: {},
  path: {},
  query: {},
});
const formValues = ref<Record<string, any>>({});
const bodyValue = ref<any>();
const rawBody = ref('');
const rawMode = ref(false);
const activeTab = ref('body');
const sending = ref(false);
const response = shallowRef<SystemApiDebugResponse>();

const visibleTabs = computed(() => {
  const current = definition.value;
  if (!current) return [];
  const tabs = [
    { key: 'path', label: `Path (${current.parameters.path.length})`, show: current.parameters.path.length > 0 },
    { key: 'query', label: `Query (${current.parameters.query.length})`, show: current.parameters.query.length > 0 },
    { key: 'body', label: 'Body', show: current.contentType !== 'none' },
    { key: 'header', label: `Header (${current.parameters.header.length})`, show: current.parameters.header.length > 0 },
    { key: 'cookie', label: `Cookie (${current.parameters.cookie.length})`, show: current.parameters.cookie.length > 0 },
  ];
  return tabs.filter((tab) => tab.show);
});

const [Modal, modalApi] = useVbenModal({
  cancelText: '关闭',
  class: 'w-[1100px]',
  confirmText: '发送请求',
  destroyOnClose: true,
  fullscreenButton: true,
  onConfirm: handleSend,
  onOpenChange(open: boolean) {
    if (open) initialize();
    else response.value = undefined;
  },
  title: '系统接口测试',
});

function initialize() {
  const data = modalApi.getData<{ document?: OpenApiDocument; item: SystemApiItem }>();
  if (!data?.item) return;
  const current = createSystemApiDefinition(data.item, data.document);
  definition.value = current;
  parameterValues.value = {
    cookie: createParameterValues(current.parameters.cookie),
    header: createParameterValues(current.parameters.header),
    path: createParameterValues(current.parameters.path),
    query: createParameterValues(current.parameters.query),
  };
  formValues.value = createParameterValues(current.formFields);
  bodyValue.value = current.body ? createInitialValue(current.body) : undefined;
  rawBody.value = bodyValue.value === undefined ? '' : JSON.stringify(bodyValue.value, null, 2);
  rawMode.value = current.body?.kind === 'json';
  activeTab.value = visibleTabs.value[0]?.key || 'header';
  response.value = undefined;
}

async function handleSend() {
  const current = definition.value;
  if (!current || sending.value) return;
  let request;
  try {
    request = buildSystemApiRequest(current, {
      body: bodyValue.value,
      form: formValues.value,
      parameters: parameterValues.value,
      rawBody: rawBody.value,
      rawMode: rawMode.value,
    });
  } catch (error) {
    message.warning((error as Error).message);
    return;
  }

  sending.value = true;
  response.value = undefined;
  modalApi.setState({ confirmLoading: true });
  const startedAt = performance.now();
  try {
    const result = await sendSystemApiDebugRequest(request);
    response.value = createHttpResponse(result, performance.now() - startedAt);
  } catch (error) {
    response.value = createRequestErrorResponse(error, performance.now() - startedAt);
  } finally {
    sending.value = false;
    modalApi.setState({ confirmLoading: false });
  }
}
</script>

<template>
  <Modal>
    <Spin :spinning="sending">
      <template v-if="definition">
        <Alert
          v-if="!definition.hasOpenApi"
          class="mb-3"
          message="该接口未匹配到 Swagger operation，仅显示接口管理元数据；写请求可使用原始 JSON 兜底。"
          show-icon
          type="warning"
        />
        <div class="api-fixed-info">
          <div class="flex items-center gap-2">
            <Tag :color="methodColors[definition.item.method] || 'default'">
              {{ definition.item.method }}
            </Tag>
            <strong>{{ definition.item.name }}</strong>
          </div>
          <div class="api-fixed-path">{{ definition.item.path }}</div>
          <div v-if="definition.item.description" class="text-sm text-muted-foreground">
            {{ definition.item.description }}
          </div>
          <div class="text-xs text-muted-foreground">
            Method 与 Path 固定，只能填写参数；请求目标始终为当前 Go Admin API Base URL。
          </div>
        </div>

        <Tabs v-model:active-key="activeTab" class="mt-4">
          <TabPane
            v-for="tab in visibleTabs"
            :key="tab.key"
            :tab="tab.label"
          >
            <ApiRequestParams
              v-if="tab.key !== 'body'"
              :fields="definition.parameters[tab.key as ParameterLocation]"
              :values="parameterValues[tab.key as ParameterLocation]"
            />
            <ApiRequestBody
              v-else
              v-model="bodyValue"
              v-model:raw-mode="rawMode"
              v-model:raw-value="rawBody"
              :body="definition.body"
              :content-type="definition.contentType"
              :form-fields="definition.formFields"
              :form-values="formValues"
            />
          </TabPane>
        </Tabs>
        <Empty v-if="!visibleTabs.length" description="该接口没有可填写的请求参数" />

        <template v-if="response">
          <Divider>响应结果</Divider>
          <ApiResponseViewer :response="response" />
        </template>
      </template>
    </Spin>
  </Modal>
</template>

<style scoped>
.api-fixed-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: hsl(var(--muted));
  border-radius: 6px;
}

.api-fixed-path {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  overflow-wrap: anywhere;
}
</style>
