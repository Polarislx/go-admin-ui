import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';

export interface FormDesignerVO {
  formId: Id;
  name: string;
  conf: string;
  fields: string[];
  status: number;
  remark?: string;
  createTime?: string;
}

export interface FormDesignerPageReqVO extends PageQuery {
  name?: string;
}

export type FormDesignerSaveReqVO = Omit<
  FormDesignerVO,
  'createTime' | 'formId'
> & {
  formId?: Id;
};

export function getFormDesignerPageApi(params: FormDesignerPageReqVO) {
  return requestClient.get<PageResult<FormDesignerVO>>(
    '/infra/form-designer/page',
    { params },
  );
}

export function getFormDesignerApi(id: Id) {
  return requestClient.get<FormDesignerVO>('/infra/form-designer/get', {
    params: { id },
  });
}

export function createFormDesignerApi(data: FormDesignerSaveReqVO) {
  return requestClient.post('/infra/form-designer/create', data);
}

export function updateFormDesignerApi(data: FormDesignerSaveReqVO) {
  return requestClient.put('/infra/form-designer/update', data);
}

export function deleteFormDesignerApi(ids: Id[]) {
  return requestClient.delete('/infra/form-designer/delete', {
    params: { ids: ids.join(',') },
  });
}
