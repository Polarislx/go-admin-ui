import type { MailLogVO } from '#/api/system/mail';
import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const sendStatusOptions = [
  { label: '待发送', value: 0 },
  { label: '发送中', value: 5 },
  { label: '成功', value: 10 },
  { label: '失败', value: 20 },
];

export const searchFormOptions: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'toMail',
      label: '收件邮箱',
      componentProps: { placeholder: '请输入收件邮箱', allowClear: true },
    },
    {
      component: 'Input',
      fieldName: 'templateCode',
      label: '模板编码',
      componentProps: { placeholder: '请输入模板编码', allowClear: true },
    },
    {
      component: 'Select',
      fieldName: 'status',
      label: '发送状态',
      componentProps: {
        placeholder: '请选择发送状态',
        allowClear: true,
        options: sendStatusOptions,
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'sendTimeRange',
      label: '发送时间',
      componentProps: {
        valueFormat: 'YYYY-MM-DD',
        allowClear: true,
        style: 'width: 100%',
      },
    },
  ],
  wrapperClass: 'grid-cols-4',
  showCollapseButton: false,
  submitOnChange: false,
  submitOnEnter: true,
};

export const gridOptions: VxeTableGridOptions<MailLogVO> = {
  rowConfig: { keyField: 'id' },
  columns: [
    { type: 'seq', title: '序号', width: 60 },
    {
      field: 'toMail',
      title: '收件邮箱',
      minWidth: 200,
      slots: { default: 'toMail' },
    },
    { field: 'templateCode', title: '模板编码', minWidth: 150 },
    { field: 'templateTitle', title: '邮件标题', minWidth: 180 },
    {
      field: 'sendStatus',
      title: '发送状态',
      width: 100,
      slots: { default: 'sendStatus' },
    },
    {
      field: 'resultUncertain',
      title: '结果状态',
      width: 120,
      slots: { default: 'resultUncertain' },
    },
    { field: 'attemptCount', title: '重试次数', width: 100 },
    { field: 'sendTime', title: '发送时间', minWidth: 160 },
    {
      field: 'action',
      title: '操作',
      width: 90,
      fixed: 'right',
      slots: { default: 'action' },
    },
  ],
  toolbarConfig: { custom: true, refresh: true, zoom: true },
};

interface DetailTextField {
  field: keyof MailLogVO;
  label: string;
  span?: number;
}

export const detailTextFieldGroups = {
  account: [
    { field: 'accountId', label: '发件账号 ID' },
    { field: 'fromMail', label: '发件邮箱' },
  ],
  template: [
    { field: 'templateCode', label: '模板编码' },
    { field: 'templateId', label: '模板 ID' },
  ],
  templateInfo: [
    { field: 'templateNickname', label: '发件人昵称', span: 2 },
    { field: 'templateTitle', label: '邮件标题', span: 2 },
  ],
} satisfies Record<string, DetailTextField[]>;
