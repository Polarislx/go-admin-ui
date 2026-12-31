import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';

/** 邮件账号 */
export interface MailAccountVO {
  id: Id;
  mail: string;
  username: string;
  password?: string;
  host: string;
  port: number;
  sslEnable: boolean;
  starttlsEnable: boolean;
  status: number;
  remark?: string;
  hasPassword?: boolean;
  createTime?: string;
  updateTime?: string;
}

export interface MailAccountPageReqVO extends PageQuery {
  mail?: string;
  host?: string;
  status?: number;
}

export interface MailAccountSaveReqVO {
  id?: Id;
  mail: string;
  username: string;
  host: string;
  port: number;
  sslEnable: boolean;
  starttlsEnable: boolean;
  status: number;
  remark?: string;
  password?: string;
}

export interface MailAccountStatusUpdateReqVO {
  id: Id;
  status: number;
}

export interface MailAccountTestReqVO {
  id: Id;
  to: string[];
}

/** 邮件模板 */
export interface MailTemplateVO {
  id: Id;
  name: string;
  code: string;
  accountId: Id;
  nickname?: string;
  title: string;
  content: string;
  params: string[];
  status: number;
  remark?: string;
  accountMail?: string;
  createTime?: string;
  updateTime?: string;
}

export interface MailTemplatePageReqVO extends PageQuery {
  name?: string;
  code?: string;
  status?: number;
}

export interface MailTemplateSaveReqVO {
  id?: Id;
  name: string;
  code: string;
  accountId: Id;
  nickname?: string;
  title: string;
  content: string;
  params: string[];
  status: number;
  remark?: string;
}

export interface MailTemplateStatusUpdateReqVO {
  id: Id;
  status: number;
}

export interface MailTemplatePreviewReqVO {
  id?: Id;
  title: string;
  content: string;
  params: Record<string, unknown>;
}

export interface MailTemplatePreviewVO {
  title: string;
  content: string;
}

export interface MailTemplateTestReqVO {
  id: Id;
  to: string[];
  cc: string[];
  bcc: string[];
  params: Record<string, unknown>;
}

/** 邮件发送日志 */
export interface MailLogVO {
  id: Id;
  userId?: Id;
  userType?: number;
  toMail: string[];
  ccMail: string[];
  bccMail: string[];
  accountId?: Id;
  fromMail?: string;
  templateId?: Id;
  templateCode?: string;
  templateNickname?: string;
  templateTitle?: string;
  templateContent?: string;
  templateParams?: string;
  sendStatus: number;
  sendTime?: string;
  sendMessageId?: string;
  sendException?: string;
  attemptCount: number;
  resultUncertain: boolean;
  createTime?: string;
}

export interface MailLogPageReqVO extends PageQuery {
  toMail?: string;
  templateCode?: string;
  status?: number;
  beginTime?: string;
  endTime?: string;
}

export function getMailAccountPageApi(params: MailAccountPageReqVO) {
  return requestClient.get<PageResult<MailAccountVO>>('/system/mail/account/page', {
    params,
  });
}

export function getMailAccountApi(id: Id) {
  return requestClient.get<MailAccountVO>('/system/mail/account/get', {
    params: { id },
  });
}

export function getMailAccountListApi() {
  return requestClient.get<MailAccountVO[]>('/system/mail/account/list');
}

export function createMailAccountApi(data: MailAccountSaveReqVO) {
  return requestClient.post('/system/mail/account/create', data);
}

export function updateMailAccountApi(data: MailAccountSaveReqVO) {
  return requestClient.put('/system/mail/account/update', data);
}

export function updateMailAccountStatusApi(data: MailAccountStatusUpdateReqVO) {
  return requestClient.put('/system/mail/account/status', data);
}

export function deleteMailAccountApi(ids: Id[]) {
  return requestClient.delete('/system/mail/account/delete', {
    params: { ids: ids.join(',') },
  });
}

export function testMailAccountApi(data: MailAccountTestReqVO) {
  return requestClient.post('/system/mail/account/test', data);
}

export function getMailTemplatePageApi(params: MailTemplatePageReqVO) {
  return requestClient.get<PageResult<MailTemplateVO>>('/system/mail/template/page', {
    params,
  });
}

export function getMailTemplateApi(id: Id) {
  return requestClient.get<MailTemplateVO>('/system/mail/template/get', {
    params: { id },
  });
}

export function createMailTemplateApi(data: MailTemplateSaveReqVO) {
  return requestClient.post('/system/mail/template/create', data);
}

export function updateMailTemplateApi(data: MailTemplateSaveReqVO) {
  return requestClient.put('/system/mail/template/update', data);
}

export function updateMailTemplateStatusApi(data: MailTemplateStatusUpdateReqVO) {
  return requestClient.put('/system/mail/template/status', data);
}

export function deleteMailTemplateApi(ids: Id[]) {
  return requestClient.delete('/system/mail/template/delete', {
    params: { ids: ids.join(',') },
  });
}

export function previewMailTemplateApi(data: MailTemplatePreviewReqVO) {
  return requestClient.post<MailTemplatePreviewVO>(
    '/system/mail/template/preview',
    data,
  );
}

export function testMailTemplateApi(data: MailTemplateTestReqVO) {
  return requestClient.post('/system/mail/template/test', data);
}

export function getMailLogPageApi(params: MailLogPageReqVO) {
  return requestClient.get<PageResult<MailLogVO>>('/system/mail/log/page', {
    params,
  });
}

export function getMailLogApi(id: Id) {
  return requestClient.get<MailLogVO>('/system/mail/log/get', { params: { id } });
}
