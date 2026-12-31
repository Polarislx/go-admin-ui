<script setup lang="ts">
import type { ServerInfoVO } from '#/api/infra/server';

import { onBeforeUnmount, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Card, Col, Progress, Row, Tag } from 'antdv-next';

import { getServerInfoApi } from '#/api/infra/server';

import { percentColors } from './data';

const info = ref<ServerInfoVO>({});
let timer: ReturnType<typeof setTimeout> | undefined;
let polling = true;

function percentColor(percent?: number) {
  const match = percentColors.find((c) => Number(percent ?? 0) <= c.percentage);
  return match ? match.color : percentColors.at(-1)!.color;
}

async function loadServerInfo() {
  try {
    const res = await getServerInfoApi();
    if (res?.code === 200) {
      info.value = res;
    }
  } catch {
    // 请求层已提示
  }
}

async function pollServerInfo() {
  await loadServerInfo();
  if (polling) {
    // 等本次采集结束后再调度，避免慢请求叠加。
    timer = setTimeout(pollServerInfo, 1000);
  }
}

onMounted(() => {
  pollServerInfo();
});

onBeforeUnmount(() => {
  polling = false;
  clearTimeout(timer);
});
</script>

<template>
  <Page content-class="flex flex-col gap-4">
    <Row :gutter="16">
      <!-- 左：运行状态概览 -->
      <Col :xs="24" :md="10">
        <Card v-if="info.cpu" :bordered="false">
          <template #title>
            <div class="flex items-center gap-4">
              <Tag color="green">Running</Tag>
              <span>{{ info.location }}</span>
            </div>
          </template>

          <Row :gutter="10">
            <Col :span="12">
              <div class="cell">
                <span class="cell-label">系统</span>
                <span class="cell-value">{{ info.os?.goOs }}</span>
              </div>
              <div class="cell">
                <span class="cell-label">内存</span>
                <span class="cell-value">
                  {{ info.mem?.used }}MB/{{ info.mem?.total }}MB
                </span>
              </div>
              <div class="cell">
                <span class="cell-label">交换分区</span>
                <span class="cell-value">
                  {{ info.swap?.used }}/{{ info.swap?.total }}
                </span>
              </div>
            </Col>
            <Col :span="12">
              <div class="cell">
                <span class="cell-label">时间</span>
                <span class="cell-value">{{ info.os?.time }}</span>
              </div>
              <div class="cell">
                <span class="cell-label">运行时间</span>
                <span class="cell-value">{{ info.bootTime }} 小时</span>
              </div>
              <div class="cell">
                <span class="cell-label">磁盘</span>
                <span class="cell-value">
                  {{ info.disk?.used }}GB/{{ info.disk?.total }}GB
                </span>
              </div>
            </Col>
          </Row>

          <Row :gutter="10">
            <Col :span="12" class="line">
              <span>下载</span>
              <span class="line-value">{{ info.net?.in }}KB</span>
            </Col>
            <Col :span="12" class="line">
              <span>上传</span>
              <span class="line-value">{{ info.net?.out }}KB</span>
            </Col>
          </Row>

          <div class="mt-4 flex flex-col gap-4">
            <div class="flex items-center gap-3">
              <span class="w-12 shrink-0">CPU</span>
              <Progress
                class="flex-1"
                :percent="info.cpu?.percent ?? 0"
                :stroke-color="percentColor(info.cpu?.percent)"
                :stroke-width="16"
              />
            </div>
            <div class="flex items-center gap-3">
              <span class="w-12 shrink-0">RAM</span>
              <Progress
                class="flex-1"
                :percent="info.mem?.percent ?? 0"
                :stroke-color="percentColor(info.mem?.percent)"
                :stroke-width="16"
              />
            </div>
            <div class="flex items-center gap-3">
              <span class="w-12 shrink-0">磁盘</span>
              <Progress
                class="flex-1"
                :percent="info.disk?.percent ?? 0"
                :stroke-color="percentColor(info.disk?.percent)"
                :stroke-width="16"
              />
            </div>
          </div>
        </Card>
      </Col>

      <!-- 右：服务器信息 -->
      <Col :xs="24" :md="14">
        <Card v-if="info.os" title="服务器信息" :bordered="false">
          <div class="cell">
            <span class="cell-label">主机名称</span>
            <span class="cell-value">{{ info.os.hostName }}</span>
          </div>
          <div class="cell">
            <span class="cell-label">操作系统</span>
            <span class="cell-value">{{ info.os.goOs }}</span>
          </div>
          <div class="cell">
            <span class="cell-label">IP地址</span>
            <span class="cell-value">{{ info.os.ip }}</span>
          </div>
          <div class="cell">
            <span class="cell-label">系统架构</span>
            <span class="cell-value">{{ info.os.arch }}</span>
          </div>
          <div class="cell">
            <span class="cell-label">CPU</span>
            <span class="cell-value">
              {{ info.cpu?.cpuInfo?.[0]?.modelName }}
            </span>
          </div>
          <div class="cell">
            <span class="cell-label">当前时间</span>
            <span class="cell-value">{{ info.os.time }}</span>
          </div>
        </Card>
      </Col>
    </Row>
  </Page>
</template>

<style scoped>
.cell {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 4px;
  font-size: 14px;
  border-bottom: 1px solid hsl(var(--border));
}

.cell-value {
  color: hsl(var(--muted-foreground));
  text-align: right;
  word-break: break-all;
}

.line {
  display: flex;
  justify-content: space-between;
  padding: 0 4px;
  margin-top: 8px;
  line-height: 40px;
  border-bottom: 1px solid hsl(var(--border));
}

.line-value {
  color: hsl(var(--muted-foreground));
}
</style>
