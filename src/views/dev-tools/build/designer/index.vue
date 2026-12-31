<script setup lang="ts">
import type { FormDesignerSaveReqVO } from '#/api/infra/form-designer';

import { computed, nextTick, onMounted, ref } from 'vue';

import FcDesigner from '@form-create/antd-designer';
import formCreate from '@form-create/antdv-next';
import { useAccess } from '@vben/access';
import { Page } from '@vben/common-ui';
import { Button, message, Spin, Tag } from 'antdv-next';
import { useRoute, useRouter } from 'vue-router';

import {
  createFormDesignerApi,
  getFormDesignerApi,
  updateFormDesignerApi,
} from '#/api/infra/form-designer';
import { registerDesignerComponents } from '#/components/form-create/designer-rules';

import CodePreview from '../components/code-preview.vue';
import FormMetaModal from '../components/form-meta-modal.vue';

defineOptions({ name: 'InfraFormDesigner' });

type DesignerType = 'copy' | 'create' | 'update';

const route = useRoute();
const router = useRouter();
const { hasAccessByCodes } = useAccess();
const designerRef = ref<any>();
const metaRef = ref<InstanceType<typeof FormMetaModal>>();
const codeRef = ref<InstanceType<typeof CodePreview>>();
const initialized = ref(false);
const designerType = ref<DesignerType>('create');
const current = ref<FormDesignerSaveReqVO>({
  name: '',
  conf: '{}',
  fields: [],
  status: 0,
  remark: '',
});

const pageTitle = computed(() => {
  if (designerType.value === 'create') return '新建表单';
  return designerType.value === 'copy' ? '复制表单' : '编辑表单';
});

const canSave = computed(() =>
  hasAccessByCodes(
    designerType.value === 'update'
      ? ['infra:formDesigner:edit']
      : ['infra:formDesigner:add'],
  ),
);

function getDesignerType(): DesignerType {
  if (route.query.type === 'copy') return 'copy';
  if (route.query.type === 'update' || route.query.id) return 'update';
  return 'create';
}

function getCurrentPayload(): FormDesignerSaveReqVO {
  const designer = designerRef.value;
  return {
    ...current.value,
    conf: formCreate.toJson(designer.getOption()),
    fields: designer.getRule().map((rule: any) => formCreate.toJson(rule)),
  };
}

async function handleSave(values: FormDesignerSaveReqVO) {
  const payload: FormDesignerSaveReqVO = {
    ...getCurrentPayload(),
    ...values,
    formId:
      designerType.value === 'update' ? current.value.formId : undefined,
  };
  if (designerType.value === 'update') {
    await updateFormDesignerApi(payload);
    current.value = payload;
    message.success('保存成功');
    return;
  }
  await createFormDesignerApi(payload);
  message.success(designerType.value === 'copy' ? '复制成功' : '创建成功');
  await router.replace('/dev-tools/build');
}

function openMetadata() {
  if (!designerRef.value) return;
  metaRef.value?.open(getCurrentPayload(), handleSave);
}

function openCodePreview() {
  if (!designerRef.value) return;
  codeRef.value?.open(getCurrentPayload());
}

onMounted(async () => {
  designerType.value = getDesignerType();
  try {
    if (designerType.value !== 'create') {
      const id = route.query.id;
      if (!id) {
        message.warning('缺少表单编号');
        await router.replace('/dev-tools/build');
        return;
      }
      const data = await getFormDesignerApi(String(id));
      current.value = {
        ...data,
        formId: designerType.value === 'copy' ? undefined : data.formId,
        name:
          designerType.value === 'copy' ? `${data.name}_copy` : data.name,
        fields: [...(data.fields || [])],
      };
    }
    initialized.value = true;
    await nextTick();
    registerDesignerComponents(designerRef.value);
    if (designerType.value !== 'create') {
      designerRef.value.setOption(formCreate.parseJson(current.value.conf));
      designerRef.value.setRule(
        (current.value.fields || []).map((field) =>
          formCreate.parseJson(field),
        ),
      );
    }
  } catch {
    initialized.value = false;
  }
});
</script>

<template>
  <Page auto-content-height content-class="flex min-h-0 flex-col p-0">
    <div class="flex items-center justify-between border-b px-4 py-3">
      <div class="flex min-w-0 items-center gap-3">
        <Button @click="router.push('/dev-tools/build')">返回</Button>
        <span class="truncate text-base font-medium">
          {{ current.name || pageTitle }}
        </span>
        <Tag :color="current.status === 0 ? 'success' : 'default'">
          {{ current.status === 0 ? '开启' : '禁用' }}
        </Tag>
      </div>
      <div class="flex gap-2">
        <Button :disabled="!initialized" @click="openCodePreview">
          JSON / 代码
        </Button>
        <Button :disabled="!initialized" @click="openMetadata">
          表单信息
        </Button>
        <Button
          v-if="canSave"
          type="primary"
          :disabled="!initialized"
          @click="openMetadata"
        >
          保存
        </Button>
      </div>
    </div>
    <div class="min-h-0 flex-1">
      <FcDesigner
        v-if="initialized"
        ref="designerRef"
        height="100%"
        :config="{ fieldReadonly: false }"
      />
      <div v-else class="flex h-full items-center justify-center">
        <Spin tip="正在加载表单设计器..." />
      </div>
    </div>
    <FormMetaModal ref="metaRef" />
    <CodePreview ref="codeRef" />
  </Page>
</template>
