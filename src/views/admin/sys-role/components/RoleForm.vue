<script setup lang="ts">
import type { SysRoleSaveReqVO, SysRoleVO } from '#/api/system/role';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import {
  createRoleApi,
  getRoleApi,
  updateRoleApi,
} from '#/api/system/role';
import { useVbenForm } from '#/adapter/form';
import { useDict } from '#/hooks/useDict';

import { getRoleFormSchema } from '../data';

const emit = defineEmits<{ success: [] }>();

const { sys_normal_disable } = useDict('sys_normal_disable');

/** 内置超级管理员角色标识 */
const ADMIN_ROLE_KEY = 'admin';

const isEdit = ref(false);
const editingRoleId = ref<string>('');
/** 当前编辑的角色是否为内置超管（admin 的权限字符不可修改） */
const isSuperAdmin = ref(false);

const [RoleEditorForm, roleFormApi] = useVbenForm({
  showDefaultActions: false,
  schema: getRoleFormSchema(
    () => isEdit.value && isSuperAdmin.value,
    () => sys_normal_disable.value,
  ),
});

const [RoleModal, roleModalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid, values } = await roleFormApi.validate();
    if (!valid) return;

    roleModalApi.lock();
    try {
      const payload = values as SysRoleSaveReqVO;
      if (isEdit.value) {
        await updateRoleApi({ ...payload, roleId: editingRoleId.value });
        message.success('修改成功');
      } else {
        await createRoleApi(payload);
        message.success('新增成功');
      }
      roleModalApi.close();
      emit('success');
    } catch {
      // 请求层已提示
    } finally {
      roleModalApi.unlock();
    }
  },
});

function openAdd() {
  isEdit.value = false;
  editingRoleId.value = '';
  isSuperAdmin.value = false;
  roleFormApi.resetForm();
  roleModalApi.setState({ title: '新增角色' });
  roleModalApi.open();
}

async function openEdit(row: SysRoleVO) {
  isEdit.value = true;
  editingRoleId.value = String(row.roleId);
  roleModalApi.setState({ title: '编辑角色' });
  roleModalApi.lock();
  try {
    const res = await getRoleApi(String(row.roleId));
    isSuperAdmin.value = res.roleKey === ADMIN_ROLE_KEY;
    roleFormApi.setValues({
      roleName: res.roleName,
      roleKey: res.roleKey,
      roleSort: res.roleSort,
      status: res.status,
      remark: res.remark,
    });
    roleModalApi.open();
  } catch {
    // 请求层已提示
  } finally {
    roleModalApi.unlock();
  }
}

defineExpose({ openAdd, openEdit });
</script>

<template>
  <RoleModal>
    <RoleEditorForm />
  </RoleModal>
</template>
