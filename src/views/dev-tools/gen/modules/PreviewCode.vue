<script setup lang="ts">
import type { GenPreviewFileVO } from '#/api/infra/gen';

import { computed, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  Alert,
  Button,
  Empty,
  message,
  RadioButton,
  RadioGroup,
  Spin,
  Tree,
} from 'antdv-next';

import { previewGenTableApi } from '#/api/infra/gen';

type FileGroup = 'backend' | 'frontend' | 'sql';
type CodeLanguage = 'go' | 'sql' | 'ts' | 'vue';

const groupLabels: Record<FileGroup, string> = {
  backend: '后端',
  frontend: '前端',
  sql: 'SQL',
};

const files = ref<GenPreviewFileVO[]>([]);
const loading = ref(false);
const activeGroup = ref<FileGroup>('backend');
const activeFilePath = ref('');

const groupedFiles = computed(() => {
  const result: Record<FileGroup, GenPreviewFileVO[]> = {
    backend: [],
    frontend: [],
    sql: [],
  };
  for (const file of files.value) result[getFileGroup(file.filePath)].push(file);
  return result;
});

const activeFile = computed(() => {
  const groupFiles = groupedFiles.value[activeGroup.value];
  return (
    groupFiles.find((file) => file.filePath === activeFilePath.value) ??
    groupFiles[0]
  );
});

interface PreviewTreeNode {
  title: string;
  key: string;
  children?: PreviewTreeNode[];
}

const selectedKeys = ref<string[]>([]);
const expandedKeys = ref<string[]>([]);

function buildFileTree(fileList: GenPreviewFileVO[]): PreviewTreeNode[] {
  const root: PreviewTreeNode[] = [];
  const dirNodes = new Map<string, PreviewTreeNode>();
  for (const file of fileList) {
    const parts = file.filePath.replaceAll('\\', '/').split('/');
    let current = root;
    let accumulated = '';
    parts.forEach((part, index) => {
      accumulated = accumulated === '' ? part : `${accumulated}/${part}`;
      if (index === parts.length - 1) {
        current.push({ title: part, key: file.filePath });
        return;
      }
      const dirKey = `dir:${accumulated}`;
      let dirNode = dirNodes.get(dirKey);
      if (!dirNode) {
        dirNode = { title: part, key: dirKey, children: [] };
        dirNodes.set(dirKey, dirNode);
        current.push(dirNode);
      }
      current = dirNode.children!;
    });
  }
  return root;
}

function collectDirKeys(nodes: PreviewTreeNode[]): string[] {
  return nodes.reduce<string[]>((list, node) => {
    if (node.children?.length) {
      list.push(node.key);
      list.push(...collectDirKeys(node.children));
    }
    return list;
  }, []);
}

const groupedTree = computed(() =>
  buildFileTree(groupedFiles.value[activeGroup.value]),
);

function syncTreeState() {
  const first = groupedFiles.value[activeGroup.value][0]?.filePath ?? '';
  activeFilePath.value = first;
  selectedKeys.value = first ? [first] : [];
  expandedKeys.value = collectDirKeys(groupedTree.value);
}

function handleTreeSelect(keys: (number | string)[]) {
  const key = String(keys[0] ?? '');
  if (groupedFiles.value[activeGroup.value].some((file) => file.filePath === key)) {
    activeFilePath.value = key;
    selectedKeys.value = [key];
  } else {
    selectedKeys.value = [];
  }
}

const highlightedCode = computed(() => {
  const file = activeFile.value;
  return file ? highlightCode(file.code, getLanguage(file.filePath)) : '';
});

const [PreviewModal, previewModalApi] = useVbenModal({
  class: 'w-[1200px]',
  fullscreen: true,
  fullscreenButton: true,
  showConfirmButton: false,
  cancelText: '关闭',
});

watch(activeGroup, syncTreeState);

function getFileGroup(filePath: string): FileGroup {
  const path = filePath.replaceAll('\\', '/').toLowerCase();
  if (path.endsWith('.sql') || /(^|\/)sql(s)?\//.test(path)) return 'sql';
  if (
    /\.(vue|tsx?|jsx?|css|less|scss)$/.test(path) ||
    /(^|\/)(frontend|web|ui|go-admin-ui)\//.test(path)
  ) {
    return 'frontend';
  }
  return 'backend';
}

function getLanguage(filePath: string): CodeLanguage {
  const path = filePath.toLowerCase();
  if (path.endsWith('.go')) return 'go';
  if (path.endsWith('.sql')) return 'sql';
  if (path.endsWith('.vue')) return 'vue';
  return 'ts';
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const keywords: Record<CodeLanguage, string[]> = {
  go: [
    'break', 'case', 'chan', 'const', 'continue', 'default', 'defer', 'else',
    'fallthrough', 'for', 'func', 'go', 'goto', 'if', 'import', 'interface',
    'map', 'package', 'range', 'return', 'select', 'struct', 'switch', 'type',
    'var', 'nil', 'true', 'false', 'string', 'int', 'int64', 'bool', 'error',
  ],
  sql: [
    'ADD', 'ALL', 'ALTER', 'AND', 'AS', 'ASC', 'BEGIN', 'BETWEEN', 'BY',
    'CASCADE', 'CASE', 'COLUMN', 'COMMENT', 'COMMIT', 'CREATE', 'DATABASE',
    'DEFAULT', 'DELETE', 'DESC', 'DISTINCT', 'DROP', 'ELSE', 'END', 'EXISTS',
    'FOREIGN', 'FROM', 'GROUP', 'HAVING', 'IN', 'INDEX', 'INNER', 'INSERT',
    'INTO', 'IS', 'JOIN', 'KEY', 'LEFT', 'LIKE', 'LIMIT', 'NOT', 'NULL', 'ON',
    'OR', 'ORDER', 'OUTER', 'PRIMARY', 'REFERENCES', 'RIGHT', 'ROLLBACK',
    'SELECT', 'SET', 'TABLE', 'THEN', 'UNION', 'UNIQUE', 'UPDATE', 'VALUES',
    'WHEN', 'WHERE',
  ],
  ts: [
    'abstract', 'any', 'as', 'async', 'await', 'boolean', 'break', 'case',
    'catch', 'class', 'const', 'continue', 'default', 'delete', 'else', 'enum',
    'export', 'extends', 'false', 'finally', 'for', 'from', 'function', 'if',
    'implements', 'import', 'in', 'instanceof', 'interface', 'let', 'new', 'null',
    'number', 'of', 'private', 'protected', 'public', 'readonly', 'return',
    'static', 'string', 'super', 'switch', 'this', 'throw', 'true', 'try', 'type',
    'undefined', 'unknown', 'var', 'void', 'while',
  ],
  vue: [
    'as', 'async', 'await', 'const', 'default', 'defineEmits', 'defineProps',
    'else', 'export', 'false', 'for', 'from', 'function', 'if', 'import', 'in',
    'interface', 'let', 'new', 'null', 'of', 'ref', 'return', 'setup', 'template',
    'this', 'true', 'type', 'undefined', 'watch',
  ],
};

/** 无依赖的轻量着色：只处理注释、字符串、数字和常用关键字，不是完整语法解析器。 */
function highlightCode(code: string, language: CodeLanguage) {
  const commentPattern =
    language === 'sql'
      ? '--[^\\n]*|/\\*[\\s\\S]*?\\*/'
      : language === 'vue'
        ? '<!--[\\s\\S]*?-->|//[^\\n]*|/\\*[\\s\\S]*?\\*/'
        : '//[^\\n]*|/\\*[\\s\\S]*?\\*/';
  const stringPattern =
    language === 'sql'
      ? "'(?:''|[^'])*'"
      : '`(?:\\\\.|[^`\\\\])*`|"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'';
  const keywordPattern = keywords[language].join('|');
  const pattern = new RegExp(
    `${commentPattern}|${stringPattern}|\\b(?:${keywordPattern})\\b|\\b\\d+(?:\\.\\d+)?\\b`,
    language === 'sql' ? 'gi' : 'g',
  );
  let result = '';
  let lastIndex = 0;
  for (const match of code.matchAll(pattern)) {
    const index = match.index ?? 0;
    const token = match[0];
    result += escapeHtml(code.slice(lastIndex, index));
    let className = 'code-keyword';
    if (
      token.startsWith('//') ||
      token.startsWith('/*') ||
      token.startsWith('--') ||
      token.startsWith('<!--')
    ) {
      className = 'code-comment';
    } else if (/^["'`]/.test(token)) {
      className = 'code-string';
    } else if (/^\d/.test(token)) {
      className = 'code-number';
    }
    result += `<span class="${className}">${escapeHtml(token)}</span>`;
    lastIndex = index + token.length;
  }
  return result + escapeHtml(code.slice(lastIndex));
}

async function copyCode() {
  if (!activeFile.value) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(activeFile.value.code);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = activeFile.value.code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.append(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      textarea.remove();
      if (!copied) throw new Error('copy failed');
    }
    message.success('代码已复制');
  } catch {
    message.error('复制失败，请手动选择代码复制');
  }
}

async function open(id: string, tableName: string) {
  files.value = [];
  activeFilePath.value = '';
  previewModalApi.setState({ title: `代码预览 - ${tableName}` });
  previewModalApi.open();
  loading.value = true;
  previewModalApi.lock();
  try {
    files.value = (await previewGenTableApi(id)) ?? [];
    const firstGroup = (['backend', 'frontend', 'sql'] as FileGroup[]).find(
      (group) => groupedFiles.value[group].length > 0,
    );
    activeGroup.value = firstGroup ?? 'backend';
    syncTreeState();
  } catch {
    // 请求层已提示
  } finally {
    loading.value = false;
    previewModalApi.unlock();
  }
}

defineExpose({ open });
</script>

<template>
  <PreviewModal>
    <Spin :spinning="loading">
      <div class="min-h-[480px]">
        <Alert
          class="mb-3"
          message="轻量语法着色"
          description="仅对 Go、Vue、TypeScript、SQL 的注释、字符串、数字和常用关键字着色，不提供完整 AST 级高亮。"
          type="info"
          show-icon
        />
        <template v-if="files.length">
          <div class="mb-3 flex items-center justify-between gap-3">
            <RadioGroup v-model:value="activeGroup" option-type="button" button-style="solid">
              <template v-for="group in ['backend', 'frontend', 'sql'] as FileGroup[]" :key="group">
                <RadioButton v-if="groupedFiles[group].length" :value="group">
                  {{ groupLabels[group] }}（{{ groupedFiles[group].length }}）
                </RadioButton>
              </template>
            </RadioGroup>
            <Button :disabled="!activeFile" @click="copyCode">复制当前文件</Button>
          </div>
          <div class="grid h-[calc(100vh-260px)] min-h-[480px] grid-cols-[350px_minmax(0,1fr)] overflow-hidden rounded border border-border">
            <div class="min-h-0 overflow-y-auto border-r border-border bg-muted/30 p-2">
              <Tree
                v-model:expanded-keys="expandedKeys"
                :selected-keys="selectedKeys"
                :tree-data="groupedTree"
                class="file-tree"
                @select="handleTreeSelect"
              />
            </div>
            <div class="flex min-h-0 min-w-0 flex-col">
              <div class="truncate border-b border-border px-3 py-2 font-mono text-xs" :title="activeFile?.filePath">
                {{ activeFile?.filePath }}
              </div>
              <pre class="code-preview m-0 min-h-0 flex-1 overflow-auto p-4 text-xs leading-5"><code v-html="highlightedCode"></code></pre>
            </div>
          </div>
        </template>
        <Empty v-else-if="!loading" description="暂无可预览文件" class="mt-24" />
      </div>
    </Spin>
  </PreviewModal>
</template>

<style scoped>
.code-preview {
  tab-size: 2;
  white-space: pre;
}

.code-preview :deep(.code-comment) {
  color: #7d8790;
}

.code-preview :deep(.code-string) {
  color: #22863a;
}

.code-preview :deep(.code-number) {
  color: #6f42c1;
}

.code-preview :deep(.code-keyword) {
  color: #d73a49;
  font-weight: 600;
}

.file-tree {
  font-size: 12px;
}

.file-tree :deep(.ant-tree-title) {
  font-size: 12px;
  white-space: normal;
  word-break: break-all;
}
</style>
