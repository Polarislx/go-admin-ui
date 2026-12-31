<script setup lang="ts">
import type { SysJobSaveReqVO, SysJobVO } from '#/api/infra/job';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import {
  createJobApi,
  getJobApi,
  updateJobApi,
} from '#/api/infra/job';
import { useVbenForm } from '#/adapter/form';
import { useDict } from '#/hooks/useDict';

import { getJobFormOptions } from '../data';

const emit = defineEmits<{ success: [] }>();

const { sys_job_group, sys_job_status } = useDict('sys_job_group', 'sys_job_status');

const isEdit = ref(false);
const editingJobId = ref<string>('');

const [JobEditorForm, jobFormApi] = useVbenForm(
  getJobFormOptions(sys_job_group, sys_job_status),
);

const [JobModal, jobModalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid, values } = await jobFormApi.validate();
    if (!valid || !values) return;

    jobModalApi.lock();
    try {
      const payload: SysJobSaveReqVO = values;
      if (isEdit.value) {
        await updateJobApi({ ...payload, jobId: editingJobId.value });
        message.success('修改成功');
      } else {
        await createJobApi(payload);
        message.success('新增成功');
      }
      jobModalApi.close();
      emit('success');
    } catch {
      // 请求层已提示
    } finally {
      jobModalApi.unlock();
    }
  },
});

async function open(row?: SysJobVO) {
  if (!row) {
    isEdit.value = false;
    editingJobId.value = '';
    jobFormApi.resetForm();
    jobModalApi.setState({ title: '新增任务' });
    jobModalApi.open();
    return;
  }

  isEdit.value = true;
  editingJobId.value = String(row.jobId);
  jobModalApi.setState({ title: '编辑任务' });
  jobModalApi.lock();
  try {
    const res = await getJobApi(String(row.jobId));
    jobFormApi.setValues(res);
    jobModalApi.open();
  } catch {
    // 请求层已提示
  } finally {
    jobModalApi.unlock();
  }
}

defineExpose({ open });
</script>

<template>
  <JobModal>
    <JobEditorForm />
  </JobModal>
</template>
