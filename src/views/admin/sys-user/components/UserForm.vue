<script setup lang="ts">
import type { DeptTreeNode } from '#/api/system/dept';
import type { SysPostVO } from '#/api/system/post';
import type { SysRoleVO } from '#/api/system/role';
import type { SysUserSaveReqVO, SysUserVO } from '#/api/system/user';

import { computed, onMounted, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import { getPostPageApi } from '#/api/system/post';
import { getRolePageApi } from '#/api/system/role';
import {
  createUserApi,
  getUserApi,
  updateUserApi,
} from '#/api/system/user';
import { useVbenForm } from '#/adapter/form';
import { useDict } from '#/hooks/useDict';

import { getUserFormSchema } from '../data';

interface UserFormProps {
  deptOptions: DeptTreeNode[];
}

const props = defineProps<UserFormProps>();
const emit = defineEmits<{ success: [] }>();

const { sys_common_status, sys_user_sex } = useDict(
  'sys_common_status',
  'sys_user_sex',
);

const postOptions = ref<SysPostVO[]>([]);
const roleOptions = ref<SysRoleVO[]>([]);
const isEdit = ref(false);
const editingUserId = ref('');

onMounted(async () => {
  const [posts, roles] = await Promise.allSettled([
    getPostPageApi({ pageSize: 1000 }),
    getRolePageApi({ pageSize: 1000 }),
  ]);
  if (posts.status === 'fulfilled') postOptions.value = posts.value?.list ?? [];
  if (roles.status === 'fulfilled') roleOptions.value = roles.value?.list ?? [];
});

const [UserEditorForm, userFormApi] = useVbenForm({
  schema: getUserFormSchema(
    computed(() => props.deptOptions),
    computed(() => sys_user_sex.value),
    computed(() => sys_common_status.value),
    computed(() =>
      postOptions.value.map((item) => ({
        label: item.postName,
        value: item.postId,
        disabled: item.status === '1',
      })),
    ),
    computed(() =>
      roleOptions.value.map((item) => ({
        label: item.roleName,
        value: item.roleId,
        disabled: item.status === '1',
      })),
    ),
  ),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

const [UserModal, userModalApi] = useVbenModal({
  class: 'w-[760px]',
  onConfirm: async () => {
    const { valid } = await userFormApi.validate();
    if (!valid) return;

    const values = (await userFormApi.getValues()) as SysUserSaveReqVO;
    userModalApi.lock();
    try {
      if (isEdit.value) {
        // 表单 schema 不含 userId，需显式携带，否则后端按 0 查询会报 record not found
        (values as SysUserSaveReqVO & { userId?: string }).userId =
          editingUserId.value;
        if (!values.password) {
          delete values.password;
        }
        await updateUserApi(values);
        message.success('修改成功');
      } else {
        await createUserApi(values);
        message.success('新增成功');
      }
      userModalApi.close();
      emit('success');
    } finally {
      userModalApi.unlock();
    }
  },
});

function openAdd() {
  isEdit.value = false;
  editingUserId.value = '';
  userFormApi.resetForm();
  userFormApi.setValues({ password: '123456' });
  userModalApi.setState({ title: '新增用户' });
  userModalApi.open();
}

async function openEdit(row: SysUserVO) {
  isEdit.value = true;
  editingUserId.value = row.userId ?? '';
  userModalApi.setState({ title: '修改用户' });
  userModalApi.open();
  const res = await getUserApi(row.userId!);
  userFormApi.setValues({ ...res, password: '' });
}

defineExpose({ openAdd, openEdit });
</script>

<template>
  <UserModal>
    <UserEditorForm />
  </UserModal>
</template>
