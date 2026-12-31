import type { Ref } from 'vue';

import type { SysMenuVO } from '#/api/system/menu';

import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { MenuStatus, MenuType } from '#/api/system/menu';
import { z } from '#/adapter/form';

const ROOT_ID = '0';

const menuTypeOptions = [
  { value: MenuType.DIR, label: '目录' },
  { value: MenuType.MENU, label: '菜单' },
  { value: MenuType.BUTTON, label: '按钮' },
];

const statusOptions = [
  { value: MenuStatus.ENABLE, label: '开启' },
  { value: MenuStatus.DISABLE, label: '关闭' },
];

export const searchFormSchema: VbenFormSchema[] = [
  {
    component: 'Input',
    fieldName: 'name',
    label: '菜单名称',
    componentProps: { placeholder: '请输入菜单名称', allowClear: true },
  },
  {
    component: 'Select',
    fieldName: 'status',
    label: '菜单状态',
    componentProps: {
      placeholder: '请选择状态',
      allowClear: true,
      options: statusOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'type',
    label: '菜单类型',
    componentProps: {
      placeholder: '请选择类型',
      allowClear: true,
      options: menuTypeOptions,
    },
  },
];

export const gridOptions: VxeTableGridOptions<SysMenuVO> = {
  columns: [
    {
      field: 'name',
      title: '菜单名称',
      minWidth: 220,
      align: 'left',
      fixed: 'left',
      treeNode: true,
    },
    {
      field: 'menuType',
      title: '类型',
      width: 80,
      slots: { default: 'menuType' },
    },
    { field: 'icon', title: '图标', width: 70, slots: { default: 'icon' } },
    { field: 'sort', title: '排序', width: 70 },
    {
      field: 'permission',
      title: '权限标识',
      minWidth: 180,
      slots: { default: 'permission' },
    },
    {
      field: 'component',
      title: '组件路径',
      minWidth: 180,
      slots: { default: 'component' },
    },
    { field: 'componentName', title: '组件名称', minWidth: 140 },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellDict',
        props: { type: 'sys_show_hide' },
      },
    },
    { field: 'createdAt', title: '创建时间', minWidth: 160 },
    {
      field: 'action',
      title: '操作',
      width: 200,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
  toolbarConfig: { custom: true, refresh: true, zoom: true },
  rowConfig: { keyField: 'menuId' },
  treeConfig: {
    transform: true,
    rowField: 'menuId',
    parentField: 'parentId',
    expandAll: false,
  },
  pagerConfig: { enabled: false },
};

export const apiColumns = [
  { title: 'API', dataIndex: 'title', width: 220 },
  { title: '路径', dataIndex: 'path', width: 240 },
];

function isHttpUrl(path?: string) {
  return !!path && /^https?:\/\//i.test(path);
}

export function getMenuFormSchema<T>(
  parentTreeData: Ref<T[]>,
  onMenuTypeChange: (event: {
    target: { value: number | string };
  }) => void,
): VbenFormSchema[] {
  return [
    {
      component: 'TreeSelect',
      fieldName: 'parentId',
      label: '上级菜单',
      formItemClass: 'col-span-2',
      componentProps: {
        placeholder: '请选择上级菜单',
        treeData: parentTreeData,
        fieldNames: { label: 'name', value: 'menuId', children: 'children' },
        treeDefaultExpandAll: true,
        showSearch: true,
        treeNodeFilterProp: 'name',
        style: 'width: 100%',
      },
      rules: z.string().min(1, '请选择上级菜单'),
      defaultValue: ROOT_ID,
    },
    {
      component: 'RadioGroup',
      fieldName: 'menuType',
      label: '菜单类型',
      formItemClass: 'col-span-2',
      componentProps: {
        options: menuTypeOptions,
        optionType: 'button',
        buttonStyle: 'solid',
        onChange: onMenuTypeChange,
      },
      rules: z.number(),
      defaultValue: MenuType.DIR,
    },
    {
      component: 'Input',
      fieldName: 'name',
      label: '菜单名称',
      formItemClass: 'col-span-2',
      componentProps: { placeholder: '请输入菜单名称', maxlength: 50 },
      rules: z.string().min(1, '请输入菜单名称'),
    },
    {
      component: 'InputNumber',
      fieldName: 'sort',
      label: '显示顺序',
      componentProps: { min: 0, max: 127, style: 'width: 100%' },
      defaultValue: 0,
      rules: z.number().min(0, '请输入显示顺序'),
    },
    {
      component: 'IconPicker',
      fieldName: 'icon',
      label: '菜单图标',
      componentProps: { placeholder: '请选择菜单图标', prefix: 'carbon' },
      dependencies: {
        triggerFields: ['menuType'],
        show: (values) => values.menuType !== MenuType.BUTTON,
      },
    },
    {
      component: 'Input',
      fieldName: 'path',
      label: '路由地址',
      componentProps: { placeholder: '请输入路由地址' },
      help: '访问的路由地址，如：`user`。如需外网地址时，则以 `http(s)://` 开头',
      dependencies: {
        triggerFields: ['menuType', 'parentId'],
        show: (values) => values.menuType !== MenuType.BUTTON,
        rules: (values) => {
          const schema = z.string().min(1, '路由地址不能为空');
          if (isHttpUrl(values.path)) {
            return schema;
          }
          if (String(values.parentId ?? ROOT_ID) === ROOT_ID) {
            return schema.refine(
              (path) => path.charAt(0) === '/',
              '路径必须以 / 开头',
            );
          }
          return schema.refine(
            (path) => path.charAt(0) !== '/',
            '路径不能以 / 开头',
          );
        },
      },
    },
    {
      component: 'Input',
      fieldName: 'component',
      label: '组件路径',
      componentProps: { placeholder: '请输入组件路径，如：admin/sys-menu/index' },
      dependencies: {
        triggerFields: ['menuType'],
        show: (values) => values.menuType === MenuType.MENU,
        rules: (values) =>
          values.menuType === MenuType.MENU && !isHttpUrl(values.path)
            ? z.string().min(1, '请输入组件路径')
            : z.string(),
      },
    },
    {
      component: 'Input',
      fieldName: 'componentName',
      label: '组件名称',
      componentProps: { placeholder: '请输入组件名称' },
      help: '需与前端组件的 name 保持一致，开启缓存时必填',
      dependencies: {
        triggerFields: ['menuType'],
        show: (values) => values.menuType === MenuType.MENU,
      },
    },
    {
      component: 'Input',
      fieldName: 'permission',
      label: '权限标识',
      formItemClass: 'col-span-2',
      componentProps: {
        placeholder: '请输入权限标识，如 system:menu:create',
        maxlength: 100,
      },
      dependencies: {
        triggerFields: ['menuType'],
        show: (values) =>
          [MenuType.MENU, MenuType.BUTTON].includes(values.menuType),
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'isFrame',
      label: '是否外链',
      componentProps: {
        options: [
          { value: '0', label: '是' },
          { value: '1', label: '否' },
        ],
      },
      defaultValue: '1',
      dependencies: {
        triggerFields: ['menuType'],
        show: (values) => values.menuType !== MenuType.BUTTON,
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'status',
      label: '菜单状态',
      componentProps: {
        options: statusOptions,
        optionType: 'button',
        buttonStyle: 'solid',
      },
      rules: z.number(),
      defaultValue: MenuStatus.ENABLE,
    },
    {
      component: 'RadioGroup',
      fieldName: 'visible',
      label: '显示状态',
      componentProps: {
        options: [
          { value: true, label: '显示' },
          { value: false, label: '隐藏' },
        ],
        optionType: 'button',
        buttonStyle: 'solid',
      },
      rules: z.boolean(),
      defaultValue: true,
      help: '选择隐藏时，路由将不会出现在侧边栏，但仍然可以访问',
      dependencies: {
        triggerFields: ['menuType'],
        show: (values) => values.menuType !== MenuType.BUTTON,
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'alwaysShow',
      label: '总是显示',
      componentProps: {
        options: [
          { value: true, label: '总是' },
          { value: false, label: '不是' },
        ],
        optionType: 'button',
        buttonStyle: 'solid',
      },
      rules: z.boolean(),
      defaultValue: true,
      help: '选择不是时，当该菜单只有一个子菜单时，不展示自己，直接展示子菜单',
      dependencies: {
        triggerFields: ['menuType'],
        show: (values) => values.menuType === MenuType.MENU,
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'keepAlive',
      label: '缓存状态',
      componentProps: {
        options: [
          { value: true, label: '缓存' },
          { value: false, label: '不缓存' },
        ],
        optionType: 'button',
        buttonStyle: 'solid',
      },
      rules: z.boolean(),
      defaultValue: true,
      help: '选择缓存时，则会被 `keep-alive` 缓存，必须填写「组件名称」字段',
      dependencies: {
        triggerFields: ['menuType'],
        show: (values) => values.menuType === MenuType.MENU,
      },
    },
  ];
}
