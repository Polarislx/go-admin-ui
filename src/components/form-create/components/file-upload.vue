<script setup lang="ts">
import { computed, ref } from 'vue';

import { Button, Image, message, Upload } from 'antdv-next';

import { uploadFileApi } from '#/api/infra/file';

const props = withDefaults(
  defineProps<{
    accept?: string | string[];
    directory?: boolean;
    disabled?: boolean;
    drag?: boolean;
    fileType?: 'file' | 'image' | 'images';
    maxCount?: number;
    maxNumber?: number;
    maxSize?: number;
    modelValue?: any;
    multiple?: boolean;
    showDescription?: boolean;
    value?: any;
  }>(),
  {
    accept: () => [],
    directory: false,
    disabled: false,
    drag: false,
    fileType: 'file',
    maxCount: undefined,
    maxNumber: undefined,
    maxSize: 2,
    modelValue: undefined,
    multiple: false,
    showDescription: false,
    value: undefined,
  },
);
const emit = defineEmits<{
  change: [value: any];
  input: [value: any];
  'update:modelValue': [value: any];
  'update:value': [value: any];
}>();

const uploading = ref(false);
const previewVisible = ref(false);
const previewUrl = ref('');

const rawValue = computed(() =>
  props.modelValue === undefined ? props.value : props.modelValue,
);
const urls = computed<string[]>(() => {
  const value = Array.isArray(rawValue.value)
    ? rawValue.value
    : String(rawValue.value || '').split(',');
  return value.map(String).filter(Boolean);
});
const maxNumber = computed(
  () =>
    props.maxNumber ??
    props.maxCount ??
    (props.fileType === 'images' ? 5 : 1),
);
const acceptedTypes = computed(() => {
  const values = Array.isArray(props.accept)
    ? props.accept
    : props.accept.split(',');
  const result = values.map((item) => item.trim()).filter(Boolean);
  if (result.length === 0 && props.fileType !== 'file') {
    return ['image/jpeg', 'image/png', 'image/gif'];
  }
  return result;
});
const accept = computed(() =>
  acceptedTypes.value
    .map((item) =>
      !item.includes('/') && !item.startsWith('.') && !item.includes('*')
        ? `.${item}`
        : item,
    )
    .join(','),
);
const canUpload = computed(
  () => maxNumber.value <= 0 || urls.value.length < maxNumber.value,
);
const multiple = computed(() => props.multiple || props.fileType === 'images');
const uploadList = computed(() =>
  urls.value.map((url, index) => ({
    uid: `${index}-${url}`,
    name: decodeURIComponent(url.split('/').pop() || `文件${index + 1}`),
    status: 'done' as const,
    thumbUrl: props.fileType === 'images' ? url : undefined,
    url,
  })),
);
const description = computed(() => {
  const format = acceptedTypes.value.length
    ? acceptedTypes.value.join('、')
    : '不限制格式';
  return `支持格式：${format}；单个文件不超过 ${props.maxSize}MB，最多上传 ${maxNumber.value} 个`;
});

function emitValue(next: string[]) {
  const value = props.fileType === 'image' ? next[0] || '' : next.join(',');
  emit('update:modelValue', value);
  emit('update:value', value);
  emit('input', value);
  emit('change', value);
}

function matchesAccept(file: File) {
  if (acceptedTypes.value.length === 0) return true;
  const name = file.name.toLowerCase();
  return acceptedTypes.value.some((item) => {
    const type = item.toLowerCase();
    if (type.endsWith('/*')) return file.type.startsWith(type.slice(0, -1));
    if (type.includes('/')) return file.type.toLowerCase() === type;
    return name.endsWith(type.startsWith('.') ? type : `.${type}`);
  });
}

function beforeUpload(file: File) {
  if (!matchesAccept(file)) {
    message.error(`不支持 ${file.name} 的文件类型`);
    return false;
  }
  if (props.maxSize > 0 && file.size / 1024 / 1024 > props.maxSize) {
    message.error(`文件大小不能超过 ${props.maxSize}MB`);
    return false;
  }
  if (!canUpload.value) {
    message.warning(`最多只能上传 ${maxNumber.value} 个文件`);
    return false;
  }
  return true;
}

async function customRequest(options: any) {
  uploading.value = true;
  try {
    const result = await uploadFileApi(options.file as File);
    const url = result.full_path || result.path;
    if (!url) throw new Error('上传接口未返回文件地址');
    const next = props.fileType === 'image' ? [url] : [...urls.value, url];
    emitValue(next);
    options.onSuccess?.(result);
  } catch (error) {
    options.onError?.(error as Error);
  } finally {
    uploading.value = false;
  }
}

function handleRemove(file: any) {
  emitValue(urls.value.filter((url) => url !== file.url));
  return true;
}

function handlePreview(file: any) {
  if (props.fileType === 'file') {
    window.open(file.url, '_blank', 'noopener');
    return;
  }
  previewUrl.value = file.url;
  previewVisible.value = true;
}
</script>

<template>
  <div v-if="fileType === 'image'" class="flex items-start gap-2">
    <Upload
      :accept="accept"
      :before-upload="beforeUpload"
      :custom-request="customRequest"
      :disabled="disabled || uploading"
      :show-upload-list="false"
    >
      <div class="fc-image-uploader">
        <img v-if="urls[0]" :src="urls[0]" alt="已上传图片" />
        <span v-else>{{ uploading ? '上传中...' : '上传图片' }}</span>
      </div>
    </Upload>
    <Button v-if="urls[0]" :disabled="disabled" danger @click="emitValue([])">
      删除
    </Button>
  </div>

  <Upload.Dragger
    v-else-if="drag && fileType === 'file'"
    :accept="accept"
    :before-upload="beforeUpload"
    :custom-request="customRequest"
    :directory="directory"
    :disabled="disabled"
    :file-list="uploadList"
    :max-count="maxNumber || undefined"
    :multiple="multiple"
    @preview="handlePreview"
    @remove="handleRemove"
  >
    <div v-if="canUpload" class="p-4">
      {{ uploading ? '上传中...' : '点击或拖拽文件到此区域上传' }}
      <div v-if="showDescription" class="mt-2 text-xs text-gray-400">
        {{ description }}
      </div>
    </div>
  </Upload.Dragger>

  <Upload
    v-else
    :accept="accept"
    :before-upload="beforeUpload"
    :custom-request="customRequest"
    :directory="directory"
    :disabled="disabled"
    :file-list="uploadList"
    :list-type="fileType === 'images' ? 'picture-card' : 'text'"
    :max-count="maxNumber || undefined"
    :multiple="multiple"
    @preview="handlePreview"
    @remove="handleRemove"
  >
    <template v-if="canUpload">
      <Button v-if="fileType === 'file'" :loading="uploading">上传文件</Button>
      <div v-else class="px-2 py-1">
        {{ uploading ? '上传中...' : '+ 上传图片' }}
      </div>
    </template>
  </Upload>

  <div
    v-if="showDescription && !(drag && fileType === 'file')"
    class="mt-1 text-xs text-gray-400"
  >
    {{ description }}
  </div>

  <Image
    v-if="previewUrl"
    :src="previewUrl"
    :preview="{
      visible: previewVisible,
      onVisibleChange: (value: boolean) => (previewVisible = value),
    }"
    style="display: none"
  />
</template>

<style scoped>
.fc-image-uploader {
  display: flex;
  width: 128px;
  height: 128px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
  background: rgb(0 0 0 / 2%);
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
}

.fc-image-uploader img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
