<script setup lang="ts">
import { computed } from 'vue';

import Editor from '@tinymce/tinymce-vue';
import tinymce from 'tinymce/tinymce';

import 'tinymce/icons/default';
import 'tinymce/models/dom';
import 'tinymce/themes/silver';
import 'tinymce/plugins/advlist';
import 'tinymce/plugins/anchor';
import 'tinymce/plugins/autolink';
import 'tinymce/plugins/autoresize';
import 'tinymce/plugins/charmap';
import 'tinymce/plugins/code';
import 'tinymce/plugins/directionality';
import 'tinymce/plugins/emoticons';
import 'tinymce/plugins/emoticons/js/emojis';
import 'tinymce/plugins/fullscreen';
import 'tinymce/plugins/help';
import 'tinymce/plugins/help/js/i18n/keynav/en';
import 'tinymce/plugins/image';
import 'tinymce/plugins/insertdatetime';
import 'tinymce/plugins/link';
import 'tinymce/plugins/lists';
import 'tinymce/plugins/media';
import 'tinymce/plugins/nonbreaking';
import 'tinymce/plugins/pagebreak';
import 'tinymce/plugins/preview';
import 'tinymce/plugins/quickbars';
import 'tinymce/plugins/save';
import 'tinymce/plugins/searchreplace';
import 'tinymce/plugins/table';
import 'tinymce/plugins/visualblocks';
import 'tinymce/plugins/visualchars';
import 'tinymce/plugins/wordcount';
import 'tinymce/skins/ui/oxide/skin.min.css';

import { uploadFileApi } from '#/api/infra/file';

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
    height?: number | string;
    modelValue?: string;
    placeholder?: string;
    readonly?: boolean;
  }>(),
  {
    disabled: false,
    height: 400,
    modelValue: '',
    placeholder: '请输入内容',
    readonly: false,
  },
);
const emit = defineEmits<{
  change: [value: string];
  'update:modelValue': [value: string];
}>();

const plugins = [
  'advlist',
  'anchor',
  'autolink',
  'autoresize',
  'charmap',
  'code',
  'directionality',
  'emoticons',
  'fullscreen',
  'help',
  'image',
  'insertdatetime',
  'link',
  'lists',
  'media',
  'nonbreaking',
  'pagebreak',
  'preview',
  'quickbars',
  'save',
  'searchreplace',
  'table',
  'visualblocks',
  'visualchars',
  'wordcount',
];

const init = computed(() => ({
  autoresize_bottom_margin: 20,
  branding: false,
  content_css: false,
  content_style:
    'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 14px; }',
  height: props.height,
  images_upload_handler: async (blobInfo: {
    blob: () => Blob;
    filename: () => string;
  }) => {
    const blob = blobInfo.blob();
    const file = new File([blob], blobInfo.filename(), { type: blob.type });
    const result = await uploadFileApi(file);
    const url = result.full_path || result.path;
    if (!url) throw new Error('上传接口未返回图片地址');
    return url;
  },
  language: 'en',
  license_key: 'gpl',
  menubar: 'file edit view insert format tools table help',
  placeholder: props.placeholder,
  plugins: plugins.join(' '),
  promotion: false,
  readonly: props.readonly || props.disabled,
  resize: true,
  skin: false,
  toolbar:
    'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image media table charmap emoticons | removeformat code fullscreen preview help',
  toolbar_mode: 'sliding',
}));

function handleUpdate(value: string) {
  emit('update:modelValue', value);
  emit('change', value);
}

// Ensure the bundler retains the locally bundled TinyMCE runtime.
void tinymce;
</script>

<template>
  <Editor
    :disabled="disabled || readonly"
    :init="init"
    :model-value="modelValue"
    @update:model-value="handleUpdate"
  />
</template>
