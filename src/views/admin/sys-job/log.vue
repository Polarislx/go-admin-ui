<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { useAccessStore } from '@vben/stores';

import { Button } from 'antdv-next';

import { unWsLogoutApi } from '#/api/infra/job';

import { jobLogStateLabels, MAX_LINES } from './data';

defineOptions({ name: 'SysJobLog' });

interface LogLine {
  at: string;
  id: number;
  text: string;
}

type State = keyof typeof jobLogStateLabels;

const state = ref<State>('connecting');
const stateLabel = computed(() => jobLogStateLabels[state.value]);

const lines = ref<Array<LogLine>>([]);
const viewport = ref<HTMLElement>();

let socket: null | WebSocket = null;
let closing = false;
let seq = 0;

const channel = { group: 'log', id: crypto.randomUUID() };

/**
 * WebSocket 使用框架级根路径；开发环境直连后端，生产环境走当前 origin。
 */
const streamUrl = () => {
  // 开发环境直连后端 8000 端口；生产环境同源部署。
  // 后端 WS 路由注册在框架级根路径 /ws/:id/:channel。
  const base = import.meta.env.DEV
    ? 'http://localhost:8000'
    : window.location.origin;
  const url = new URL(base);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.pathname = `/ws/${channel.id}/${channel.group}`;
  url.searchParams.set('token', useAccessStore().accessToken ?? '');
  return url.toString();
};

let scrollQueued = false;

const append = (text: string) => {
  lines.value.push({
    at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    id: seq++,
    text,
  });
  if (lines.value.length > MAX_LINES) {
    lines.value.splice(0, lines.value.length - MAX_LINES);
  }

  // 跟随尾部滚动（tail -f 行为）：一次批量刷新只滚动一次
  if (scrollQueued) return;
  scrollQueued = true;
  void nextTick(() => {
    scrollQueued = false;
    if (viewport.value) {
      viewport.value.scrollTop = viewport.value.scrollHeight;
    }
  });
};

const connect = () => {
  if (socket && socket.readyState <= WebSocket.OPEN) return;
  state.value = 'connecting';
  socket = new WebSocket(streamUrl());
  socket.onopen = () => {
    state.value = 'open';
  };
  socket.onmessage = (event) => append(String(event.data));
  // 不自动重连：服务端不可用时避免无限重试，重连由用户手动触发
  socket.onerror = () => {
    state.value = 'closed';
  };
  socket.onclose = () => {
    state.value = 'closed';
    if (!closing) {
      void unWsLogoutApi(channel.id, channel.group).catch(() => {});
    }
  };
};

onMounted(connect);

onBeforeUnmount(async () => {
  closing = true;
  socket?.close();
  try {
    await unWsLogoutApi(channel.id, channel.group);
  } catch {
    // 拦截器已提示；服务端在关闭时也会清理 channel
  }
});
</script>

<template>
  <Page>
    <div class="job-log">
      <div class="job-log__bar">
        <span class="job-log__state" :class="`is-${state}`">
          <i class="job-log__dot" />{{ stateLabel }}
        </span>
        <span class="job-log__count">共 {{ lines.length }} 行</span>
        <div class="job-log__actions">
          <Button :disabled="!lines.length" @click="lines = []">清空</Button>
          <Button v-if="state === 'closed'" type="primary" @click="connect">
            重新连接
          </Button>
        </div>
      </div>

      <div ref="viewport" class="job-log__viewport">
        <p v-if="!lines.length" class="job-log__empty">
          {{ state === 'open' ? '等待日志输出...' : '连接已断开' }}
        </p>
        <!-- 最新行在底部，与终端阅读习惯一致 -->
        <p v-for="line in lines" :key="line.id" class="job-log__line">
          <span class="job-log__time">{{ line.at }}</span>{{ line.text }}
        </p>
      </div>
    </div>
  </Page>
</template>

<style scoped>
.job-log {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.job-log__bar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.job-log__state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: hsl(var(--muted-foreground));
}

.job-log__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: hsl(var(--muted-foreground));
}

.is-open .job-log__dot {
  background: hsl(var(--success));
}

.is-closed .job-log__dot {
  background: hsl(var(--destructive));
}

.is-connecting .job-log__dot {
  background: hsl(var(--warning));
}

.job-log__count {
  font-size: 12px;
  color: hsl(var(--muted-foreground));
  font-variant-numeric: tabular-nums;
}

.job-log__actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}

/* 终端风格：深色背景在亮/暗主题下保持一致 */
.job-log__viewport {
  height: 520px;
  overflow-y: auto;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid hsl(var(--border));
  background: #0f1720;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.7;
}

.job-log__line {
  margin: 0;
  color: #cfe3f5;
  white-space: pre-wrap;
  word-break: break-all;
}

.job-log__time {
  margin-right: 10px;
  color: #5d768c;
  font-variant-numeric: tabular-nums;
}

.job-log__empty {
  margin: 0;
  color: #5d768c;
}
</style>
