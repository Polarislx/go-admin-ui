<script setup lang="ts">
import type { SysMenuQueryReqVO, SysMenuVO } from '#/api/system/menu';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import {
  Button,
  message,
  Popconfirm,
  Popover,
  Table as ATable,
  Tag,
} from 'antdv-next';

import {
  deleteMenuApi,
  getMenuListApi,
  MenuType,
} from '#/api/system/menu';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import MenuForm from './components/MenuForm.vue';
import { apiColumns, gridOptions, searchFormSchema } from './data';

defineOptions({ name: 'SysMenuManage' });

const menuFormRef = ref<InstanceType<typeof MenuForm>>();

const isExpanded = ref(false);

const [Grid, gridApi] = useVbenVxeGrid<SysMenuVO>({
  tableTitle: '菜单列表',
  gridOptions: {
    ...gridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          _params: Record<string, any>,
          formValues: Record<string, any>,
        ) => {
          const params: SysMenuQueryReqVO = { ...formValues };
          const res = await getMenuListApi(params);
          return { list: res, count: res.length };
        },
      },
    },
  },
  formOptions: {
    schema: searchFormSchema,
    wrapperClass: 'grid-cols-4',
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  },
});

function toggleExpand() {
  isExpanded.value = !isExpanded.value;
  (gridApi.grid as any)?.setAllTreeExpand(isExpanded.value);
}

function handleAdd() {
  menuFormRef.value?.openAdd();
}

function handleEdit(row: SysMenuVO) {
  menuFormRef.value?.openEdit(row);
}

function handleAddUnder(row: SysMenuVO) {
  menuFormRef.value?.openAddUnder(row);
}

async function handleDelete(ids: string[]) {
  await deleteMenuApi(ids);
  message.success('删除成功');
  gridApi.query();
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Button
          v-access:code="['system:menu:create']"
          type="primary"
          @click="handleAdd()"
        >
          新增菜单
        </Button>
        <Button class="ml-2" @click="toggleExpand">
          {{ isExpanded ? '收缩' : '展开' }}
        </Button>
      </template>
      <template #menuType="{ row }">
        <Tag v-if="row.menuType === MenuType.DIR" color="blue">目录</Tag>
        <Tag v-else-if="row.menuType === MenuType.MENU" color="green">菜单</Tag>
        <Tag v-else-if="row.menuType === MenuType.BUTTON" color="orange">
          按钮
        </Tag>
      </template>
      <template #icon="{ row }">
        <IconifyIcon
          v-if="row.icon && row.menuType !== MenuType.BUTTON"
          class="size-4"
          :icon="row.icon"
        />
        <IconifyIcon
          v-else-if="row.menuType === MenuType.BUTTON"
          class="size-4"
          icon="carbon:square-outline"
        />
        <span v-else>-</span>
      </template>
      <template #permission="{ row }">
        <Popover
          v-if="row.sysApi && row.sysApi.length"
          trigger="hover"
          placement="top"
          :overlay-style="{ width: '520px' }"
        >
          <template #content>
            <ATable
              :data-source="row.sysApi"
              :columns="apiColumns"
              size="small"
              :pagination="false"
              :scroll="{ y: 260 }"
            />
          </template>
          <span>{{ row.permission || '-' }}</span>
        </Popover>
        <span v-else>{{ row.permission || '-' }}</span>
      </template>
      <template #component="{ row }">
        {{ row.menuType === MenuType.MENU ? row.component || '-' : '-' }}
      </template>
      <template #action="{ row }">
        <Button
          v-access:code="['system:menu:update']"
          type="link"
          size="small"
          @click="handleEdit(row)"
        >
          修改
        </Button>
        <Popconfirm
          title="确认删除该菜单吗？"
          @confirm="handleDelete([String(row.menuId)])"
        >
          <Button
            v-access:code="['system:menu:delete']"
            type="link"
            size="small"
            danger
          >
            删除
          </Button>
        </Popconfirm>
        <Button
          v-access:code="['system:menu:create']"
          type="link"
          size="small"
          :title="`在${row.name}下新增`"
          @click="handleAddUnder(row)"
        >
          新增下级
        </Button>
      </template>
    </Grid>

    <MenuForm ref="menuFormRef" @success="gridApi.query()" />
  </Page>
</template>
