import { cloneDeep } from '@vben/utils';

import { getDictTypeListApi } from '#/api/system/dict';

function buildUUID() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function localeProps(t: any, prefix: string, value: any[]) {
  return value.map((item) => ({
    ...item,
    title: t(`props.${item.title}`) || item.title,
    info: item.info ? t(`${prefix}.${item.name}.info`) : undefined,
  }));
}

function makeRequiredRule() {
  return {
    field: 'formCreate$required',
    title: '是否必填',
    type: 'Required',
  };
}

const selectControl = {
  condition: '==',
  handle: (value: any) => value === 'select',
  method: 'hidden',
  rule: [
    'multiple',
    'clearable',
    'collapseTags',
    'multipleLimit',
    'allowCreate',
    'filterable',
    'noMatchText',
    'remote',
    'remoteMethod',
    'reserveKeyword',
    'defaultFirstOption',
    'automaticDropdown',
  ],
  value: 'select',
};

const selectRule = [
  {
    type: 'select',
    field: 'selectType',
    title: '选择器类型',
    value: 'select',
    options: [
      { label: '下拉选择', value: 'select' },
      { label: '单选框', value: 'radio' },
      { label: '多选框', value: 'checkbox' },
    ],
    control: [selectControl],
  },
  { type: 'switch', field: 'filterable', title: '是否可搜索' },
  { type: 'switch', field: 'multiple', title: '是否多选' },
  { type: 'switch', field: 'disabled', title: '是否禁用' },
  { type: 'switch', field: 'clearable', title: '是否可以清空选项' },
  { type: 'switch', field: 'collapseTags', title: '多选时是否将选中值按文字的形式展示' },
  { type: 'inputNumber', field: 'multipleLimit', title: '多选时用户最多可以选择的项目数', props: { min: 0 } },
  { type: 'input', field: 'autocomplete', title: 'autocomplete 属性' },
  { type: 'input', field: 'placeholder', title: '输入框占位文本' },
  { type: 'switch', field: 'allowCreate', title: '是否允许用户创建新条目' },
  { type: 'input', field: 'noMatchText', title: '搜索条件无匹配时显示的文字' },
  { type: 'input', field: 'noDataText', title: '选项为空时显示的文字' },
  { type: 'switch', field: 'reserveKeyword', title: '多选且可搜索时，是否在选中一个选项后保留当前的搜索关键词' },
  { type: 'switch', field: 'defaultFirstOption', title: '在输入框按下回车，选择第一个匹配项' },
  { type: 'switch', field: 'popperAppendToBody', title: '是否将弹出框插入至 body 元素', value: true },
  { type: 'switch', field: 'automaticDropdown', title: '对于不可搜索的 Select，是否在输入框获得焦点后自动弹出选项菜单' },
];

const fileAccept = [
  { label: 'DOC', value: 'doc' },
  { label: 'XLS', value: 'xls' },
  { label: 'PPT', value: 'ppt' },
  { label: 'TXT', value: 'txt' },
  { label: 'PDF', value: 'pdf' },
];
const imageAccept = [
  { label: 'JPEG', value: 'image/jpeg' },
  { label: 'PNG', value: 'image/png' },
  { label: 'GIF', value: 'image/gif' },
  { label: 'BMP', value: 'image/bmp' },
  { label: 'WEBP', value: 'image/webp' },
  { label: 'SVG', value: 'image/svg+xml' },
  { label: 'TIFF', value: 'image/tiff' },
  { label: 'ICO', value: 'image/x-icon' },
  { label: 'AVIF', value: 'image/avif' },
];
const imageProps = [
  { type: 'select', field: 'accept', title: '文件类型', value: ['image/jpeg', 'image/png', 'image/gif'], props: { multiple: true, options: imageAccept } },
  { type: 'inputNumber', field: 'maxSize', title: '图片大小限制', value: 5, info: '单位 MB' },
  { type: 'switch', field: 'disabled', title: '是否禁用', value: false },
];

const dictTypeOptions: { label: string; value: string }[] = [];

const components = [
  {
    name: 'Tinymce',
    label: '富文本',
    icon: 'icon-editor',
    group: 'main',
    rule: () => ({ type: 'Tinymce', field: buildUUID(), title: '富文本', info: '', $required: false, props: {} }),
    props: (_rule: any, t: any) => localeProps(t, 'props.editor', [
      { type: 'input', field: 'height', title: '高度' },
      { type: 'switch', field: 'readonly', title: '只读' },
    ]),
  },
  {
    name: 'FileUpload',
    label: '文件上传',
    icon: 'icon-upload',
    group: 'main',
    rule: () => ({ type: 'FileUpload', field: buildUUID(), title: '文件上传', info: '', $required: false, props: {} }),
    props: (_rule: any, t: any) => localeProps(t, 'props.uploadFile', [
      { type: 'select', field: 'accept', title: '文件类型', value: ['doc', 'xls', 'ppt', 'txt', 'pdf'], props: { multiple: true, options: fileAccept } },
      { type: 'switch', field: 'drag', title: '拖拽上传', value: false },
      { type: 'switch', field: 'showDescription', title: '显示上传说明', value: true },
      { type: 'inputNumber', field: 'maxSize', title: '文件大小限制', value: 5, info: '单位 MB' },
      { type: 'inputNumber', field: 'maxNumber', title: '文件数量限制', value: 5 },
      { type: 'switch', field: 'disabled', title: '是否禁用', value: false },
    ]),
  },
  {
    name: 'ImageUpload',
    label: '单图上传',
    icon: 'icon-image',
    group: 'main',
    rule: () => ({ type: 'ImageUpload', field: buildUUID(), title: '单图上传', info: '', $required: false, props: {} }),
    props: (_rule: any, t: any) => localeProps(t, 'props.uploadImage', imageProps),
  },
  {
    name: 'ImagesUpload',
    label: '多图上传',
    icon: 'icon-image',
    group: 'main',
    rule: () => ({ type: 'ImagesUpload', field: buildUUID(), title: '多图上传', info: '', $required: false, props: {} }),
    props: (_rule: any, t: any) => localeProps(t, 'props.uploadImages', [
      { type: 'select', field: 'accept', title: '文件类型', value: ['image/jpeg', 'image/png', 'image/gif'], props: { multiple: true, options: imageAccept } },
      { type: 'inputNumber', field: 'maxSize', title: '图片大小限制', value: 5, info: '单位 MB' },
      { type: 'inputNumber', field: 'maxNumber', title: '图片数量限制', value: 5 },
      { type: 'switch', field: 'disabled', title: '是否禁用', value: false },
    ]),
  },
  {
    name: 'IframeComponent',
    label: '网页 iframe',
    icon: 'icon-link',
    group: 'main',
    rule: () => ({ type: 'IframeComponent', field: buildUUID(), title: '网页 iframe', info: '', $required: false, modelField: 'value', props: {} }),
    props: (_rule: any, t: any) => localeProps(t, 'props.iframe', [
      { type: 'input', field: 'url', title: '链接地址', value: '', props: { placeholder: '请输入 iframe 链接地址' } },
      { type: 'input', field: 'height', title: '高度', value: '500px', props: { placeholder: '例如：500px、50vh' } },
      { type: 'input', field: 'width', title: '宽度', value: '100%', props: { placeholder: '例如：100%、800px' } },
      { type: 'select', field: 'loading', title: '加载方式', value: 'lazy', options: [{ label: '懒加载', value: 'lazy' }, { label: '立即加载', value: 'eager' }] },
      { type: 'switch', field: 'allowfullscreen', title: '允许全屏', value: true },
      { type: 'input', field: 'sandbox', title: '沙箱策略', value: '', props: { placeholder: '例如：allow-scripts allow-same-origin' } },
    ]),
  },
  {
    name: 'AreaSelect',
    label: '省市区选择器',
    icon: 'icon-location',
    group: 'main',
    rule: () => ({ type: 'AreaSelect', field: `area_${Date.now()}`, title: '省市区选择器', info: '', $required: false, modelField: 'value', props: {} }),
    props: (_rule: any, t: any) => localeProps(t, 'props.areaSelect', [
      { type: 'select', field: 'level', title: '选择器级别', value: 3, options: [{ label: '省', value: 1 }, { label: '省/市', value: 2 }, { label: '省/市/区', value: 3 }] },
      { type: 'input', field: 'placeholder', title: '占位提示', value: '请选择省市区' },
      { type: 'switch', field: 'clearable', title: '可清空', value: true },
      { type: 'switch', field: 'showAllLevels', title: '显示完整路径', value: true },
      { type: 'input', field: 'separator', title: '分隔符', value: '/' },
      { type: 'switch', field: 'disabled', title: '是否禁用', value: false },
    ]),
  },
  {
    name: 'UserSelect',
    label: '用户选择器',
    icon: 'icon-eye',
    group: 'system',
    select: true,
    rule: (option: any) => ({ type: option.name, field: buildUUID(), title: option.label, info: '', $required: false, props: { defaultCurrentUser: false } }),
    props: () => [
      { type: 'switch', field: 'defaultCurrentUser', title: '默认当前用户', value: false },
      ...cloneDeep(selectRule),
    ],
  },
  {
    name: 'DeptSelect',
    label: '部门选择器',
    icon: 'icon-tree',
    group: 'system',
    select: true,
    rule: (option: any) => ({ type: option.name, field: buildUUID(), title: option.label, info: '', $required: false, props: { returnType: 'id', defaultCurrentDept: false } }),
    props: () => [
      { type: 'select', field: 'returnType', title: '返回值类型', value: 'id', options: [{ label: '部门ID', value: 'id' }, { label: '部门名称', value: 'name' }] },
      { type: 'switch', field: 'defaultCurrentDept', title: '默认当前用户部门', value: false },
      ...cloneDeep(selectRule),
    ],
  },
  {
    name: 'DictSelect',
    label: '字典选择器',
    icon: 'icon-descriptions',
    group: 'system',
    rule: () => ({ type: 'DictSelect', field: buildUUID(), title: '字典选择器', info: '', $required: false, modelField: 'value', props: {} }),
    props: (_rule: any, t: any) => [
      ...localeProps(t, 'props.dictSelect', [
        { type: 'select', field: 'dictType', title: '字典类型', value: '', props: { filterable: true, clearable: true, placeholder: '请选择字典类型', options: dictTypeOptions } },
        { type: 'select', field: 'valueType', title: '值类型', value: 'str', options: [{ label: 'int', value: 'int' }, { label: 'str', value: 'str' }, { label: 'bool', value: 'bool' }] },
      ]),
      ...cloneDeep(selectRule),
    ],
  },
  {
    name: 'ApiSelect',
    label: '接口选择器',
    icon: 'icon-json',
    group: 'system',
    select: true,
    rule: (option: any) => ({ type: option.name, field: buildUUID(), title: option.label, info: '', $required: false, props: { method: 'GET' } }),
    props: (_rule: any, t: any) => [
      ...localeProps(t, 'props.apiSelect', [
        { type: 'input', field: 'url', title: '接口地址', props: { placeholder: '/system/user/page' } },
        {
          type: 'select',
          field: 'method',
          title: '请求方法',
          value: 'GET',
          options: [{ label: 'GET', value: 'GET' }, { label: 'POST', value: 'POST' }],
          control: [
            {
              value: 'GET',
              condition: '!=',
              method: 'hidden',
              rule: [
                { type: 'input', field: 'data', title: '请求参数', props: { type: 'textarea', rows: 4 } },
              ],
            },
          ],
        },
        { type: 'input', field: 'dataPath', title: '数据路径', value: '', props: { placeholder: '默认自动识别数组或 list' } },
        { type: 'input', field: 'labelField', title: '标签字段', value: 'label', info: '可以使用 ${属性} 拼接，例如：${nickName}（${deptName}）' },
        { type: 'input', field: 'valueField', title: '值字段', value: 'value', info: '可以使用 ${属性} 拼接，例如：${userId}' },
        { type: 'input', field: 'parseFunc', title: '解析函数', props: { type: 'textarea', rows: 6 }, info: '自定义选项解析函数，示例：(data) => { return data.list }' },
        { type: 'switch', field: 'remote', title: '远程搜索' },
        { type: 'input', field: 'remoteField', title: '远程搜索参数名', value: 'label' },
      ]),
      ...cloneDeep(selectRule),
    ],
    event: ['click', 'change', 'visibleChange', 'clear', 'blur', 'focus'],
  },
];

export function registerDesignerComponents(designer: any) {
  designer.removeMenuItem('upload');
  designer.removeMenuItem('fcEditor');
  designer.removeMenu('system');

  for (const option of components) {
    const component = {
      label: option.label,
      name: option.name,
      icon: option.icon,
      menu: option.group,
      rule: () => option.rule(option),
      props(rule: any, { t }: any) {
        return [makeRequiredRule(), ...option.props(rule, t)];
      },
      event: option.event,
    };
    designer.addComponent(component);
  }

  designer.addMenu({
    name: 'system',
    title: '系统字段',
    list: components
      .filter((option) => option.group === 'system')
      .map((option) => ({ icon: option.icon, name: option.name, label: option.label })),
  });

  getDictTypeListApi()
    .then((list) => {
      dictTypeOptions.splice(
        0,
        dictTypeOptions.length,
        ...list.flatMap((item) =>
          item.dictName && item.dictType
            ? [{ label: item.dictName, value: item.dictType }]
            : [],
        ),
      );
    })
    .catch(() => {
      dictTypeOptions.splice(0, dictTypeOptions.length);
    });
}
