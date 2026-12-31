import type { App, Component } from 'vue';

import FcDesigner from '@form-create/antd-designer';
import FcTitle from '@form-create/antd-designer/src/components/FcTitle.vue';
import SignaturePad from '@form-create/antd-designer/src/components/SignaturePad.vue';
import FcTable from '@form-create/antd-designer/src/components/table/Table.vue';
import TableForm from '@form-create/antd-designer/src/components/tableForm/TableForm.vue';
import formCreate from '@form-create/antdv-next';
import install from '@form-create/antdv-next/auto-import';
import { defineComponent, h } from 'vue';
import {
  Alert,
  Badge,
  Card,
  Collapse,
  CollapsePanel,
  ConfigProvider,
  Divider,
  Dropdown,
  Image,
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSider,
  Menu,
  MenuDivider,
  MenuItem,
  message,
  Popconfirm,
  Table,
  TableColumn,
  TabPane,
  Tabs,
  Tag,
  Transfer,
} from 'antdv-next';

import '@form-create/antd-designer/src/style/index.css';
import '@form-create/antd-designer/src/style/icon.css';

import ApiSelect from '#/components/form-create/components/api-select.vue';
import AreaSelect from '#/components/form-create/components/area-select.vue';
import DeptSelect from '#/components/form-create/components/dept-select.vue';
import DictSelect from '#/components/form-create/components/dict-select.vue';
import FileUpload from '#/components/form-create/components/file-upload.vue';
import Iframe from '#/components/form-create/components/iframe.vue';
import Tinymce from '#/components/form-create/components/tinymce.vue';
import UserSelect from '#/components/form-create/components/user-select.vue';

const antdComponents: Component[] = [
  Alert,
  Badge,
  Card,
  Collapse,
  CollapsePanel,
  ConfigProvider,
  Divider,
  Dropdown,
  Image,
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSider,
  Menu,
  MenuDivider,
  MenuItem,
  Popconfirm,
  Table,
  TableColumn,
  TabPane,
  Tabs,
  Tag,
  Transfer,
];

const TreeOptions = (FcDesigner as any).designerForm.component('TreeOptions');
const TreeOptionsWithKeys = defineComponent({
  extends: TreeOptions,
  computed: {
    treeData(this: any) {
      const treeData = (TreeOptions as any).computed.treeData.call(this);
      const setKeys = (nodes: any[], prefix = '') => {
        nodes.forEach((node, index) => {
          Object.defineProperty(node, 'key', {
            configurable: true,
            enumerable: false,
            value: `${prefix}${index}`,
            writable: true,
          });
          if (node.children) setKeys(node.children, `${prefix}${index}-`);
        });
      };
      setKeys(treeData);
      return treeData;
    },
  },
});

function createUploadComponent(name: string, fileType: 'image' | 'images') {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_props, { attrs }) {
      return () => h(FileUpload, { ...attrs, fileType });
    },
  });
}

const components: Record<string, Component> = {
  ApiSelect,
  AreaSelect,
  DeptSelect,
  DictSelect,
  Tinymce,
  FileUpload,
  ImageUpload: createUploadComponent('ImageUpload', 'image'),
  ImagesUpload: createUploadComponent('ImagesUpload', 'images'),
  IframeComponent: Iframe,
  UserSelect,
};

export function setupFormCreate(app: App) {
  antdComponents.forEach((component) => {
    if (component.name) app.component(component.name, component);
  });
  app.component('AMessage', message as unknown as Component);
  formCreate.use(install);
  app.use(formCreate);
  app.use(FcDesigner);
  FcDesigner.designerForm.component('TreeOptions', TreeOptionsWithKeys);
  formCreate.component('fcTable', FcTable);
  formCreate.component('fcTitle', FcTitle);
  formCreate.component('signaturePad', SignaturePad);
  formCreate.component('tableForm', TableForm);
  app.component('fcTable', FcTable);
  app.component('fcTitle', FcTitle);
  app.component('signaturePad', SignaturePad);
  app.component('tableForm', TableForm);
  Object.entries(components).forEach(([name, component]) => {
    app.component(name, component);
    (FcDesigner as any).component(name, component);
  });
}
