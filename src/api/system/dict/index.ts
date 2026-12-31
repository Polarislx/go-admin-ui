import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';

/** 字典类型信息（主键 json 字段为 id） */
export interface SysDictTypeVO {
  id?: Id;
  dictName?: string;
  dictType?: string;
  status?: string;
  remark?: string;
  createdAt?: string;
}

/** 字典类型分页查询参数 */
export interface SysDictTypePageReqVO extends PageQuery {
  dictName?: string;
  dictType?: string;
  status?: string;
  createdAtBegin?: string;
  createdAtEnd?: string;
}

/** 字典类型新增或修改参数 */
export type SysDictTypeSaveReqVO = Omit<SysDictTypeVO, 'createdAt'>;

/** 字典数据信息 */
export interface SysDictDataVO {
  dictCode?: Id;
  dictSort?: number;
  dictLabel?: string;
  dictValue?: string;
  dictType?: string;
  colorType?: string;
  cssClass?: string;
  listClass?: string;
  isDefault?: string;
  status?: string;
  remark?: string;
  createdAt?: string;
}

/** 字典数据分页查询参数 */
export interface SysDictDataPageReqVO extends PageQuery {
  dictType?: string;
  dictLabel?: string;
  status?: string;
}

/** 字典数据新增或修改参数 */
export type SysDictDataSaveReqVO = Omit<SysDictDataVO, 'createdAt'>;

/** 字典选项（label / value，用于下拉框渲染；colorType/cssClass 供标签着色） */
export interface DictOptionVO {
  label: string;
  value: string;
  colorType?: string;
  cssClass?: string;
}

/**
 * 获取字典类型分页列表
 */
export function getDictTypePageApi(params?: SysDictTypePageReqVO) {
  return requestClient.get<PageResult<SysDictTypeVO>>('/system/dict/type/page', {
    params,
  });
}

/**
 * 获取字典类型全量列表（非分页）
 */
export function getDictTypeListApi() {
  return requestClient.get<SysDictTypeVO[]>('/system/dict/type/list');
}

/**
 * 获取字典类型详情
 */
export function getDictTypeApi(id: Id) {
  return requestClient.get<SysDictTypeVO>('/system/dict/type/get', {
    params: { id },
  });
}

/**
 * 新增字典类型
 */
export function createDictTypeApi(data: SysDictTypeSaveReqVO) {
  return requestClient.post('/system/dict/type/create', data);
}

/**
 * 修改字典类型
 */
export function updateDictTypeApi(data: SysDictTypeSaveReqVO) {
  return requestClient.put('/system/dict/type/update', data);
}

/**
 * 删除字典类型
 * 注意：后端 Delete 接口绑定 query（binding.Query），ids 需以逗号分隔拼到 URL 上
 */
export function deleteDictTypeApi(ids: Id[]) {
  return requestClient.delete('/system/dict/type/delete', {
    params: { ids: ids.join(',') },
  });
}

/**
 * 获取字典数据分页列表
 */
export function getDictDataPageApi(params?: SysDictDataPageReqVO) {
  return requestClient.get<PageResult<SysDictDataVO>>('/system/dict/data/page', {
    params,
  });
}

/**
 * 批量获取多个字典类型的启用项（key 为类型编码）
 * 后端 dictTypes 为 csv 集合参数，需逗号分隔拼接
 */
export function getDictDataListBatchApi(dictTypes: string[]) {
  return requestClient.get<Record<string, DictOptionVO[]>>(
    '/system/dict/data/list-batch',
    {
      params: { dictTypes: dictTypes.join(',') },
    },
  );
}

/**
 * 获取字典数据详情
 * 注意：该接口的查询参数名为 dictCode（而非 id）
 */
export function getDictDataApi(dictCode: Id) {
  return requestClient.get<SysDictDataVO>('/system/dict/data/get', {
    params: { dictCode },
  });
}

/**
 * 新增字典数据
 */
export function createDictDataApi(data: SysDictDataSaveReqVO) {
  return requestClient.post('/system/dict/data/create', data);
}

/**
 * 修改字典数据
 */
export function updateDictDataApi(data: SysDictDataSaveReqVO) {
  return requestClient.put('/system/dict/data/update', data);
}

/**
 * 删除字典数据
 * 注意：后端 Delete 接口绑定 query（binding.Query），ids 需以逗号分隔拼到 URL 上
 */
export function deleteDictDataApi(ids: Id[]) {
  return requestClient.delete('/system/dict/data/delete', {
    params: { ids: ids.join(',') },
  });
}
