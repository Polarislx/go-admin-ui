import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';

/** 代码生成表配置 */
export interface GenTableVO {
  tableId?: Id;
  tableName?: string;
  tableComment?: string;
  className?: string;
  tplCategory?: string;
  /** 是否同时生成 app 用户端接口，管理端接口始终生成。 */
  generateApp?: boolean;
  packageName?: string;
  moduleName?: string;
  moduleFrontName?: string;
  businessName?: string;
  functionName?: string;
  functionAuthor?: string;
  pkColumn?: string;
  pkGoField?: string;
  pkJsonField?: string;
  options?: string;
  treeCode?: string;
  treeParentCode?: string;
  treeName?: string;
  tree?: boolean;
  crud?: boolean;
  remark?: string;
  isDataScope?: number;
  isActions?: number;
  isAuth?: number;
  isLogicalDelete?: string;
  logicalDelete?: boolean;
  logicalDeleteColumn?: string;
  dataScope?: string;
  params?: Record<string, any>;
  columns?: GenTableColumnVO[];
  dataSource?: string;
  parentMenuId?: Id;
  backendTemplate?: string;
  frontendTemplate?: string;
  /** zip=下载压缩包；path=按配置路径生成 */
  generateType?: string;
  genPath?: string;
  backendPath?: string;
  frontendPath?: string;
  treeParentColumn?: string;
  treeNameColumn?: string;
  treeSortColumn?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** 代码生成字段配置 */
export interface GenTableColumnVO {
  columnId?: Id;
  tableId?: Id;
  columnName?: string;
  columnComment?: string;
  columnType?: string;
  goType?: string;
  goField?: string;
  jsonField?: string;
  isPk?: string;
  isIncrement?: string;
  isRequired?: string;
  isInsert?: string;
  isEdit?: string;
  isList?: string;
  isQuery?: string;
  queryType?: string;
  htmlType?: string;
  dictType?: string;
  sort?: number;
  list?: string;
  pk?: boolean;
  required?: boolean;
  superColumn?: boolean;
  usableColumn?: boolean;
  increment?: boolean;
  insert?: boolean;
  edit?: boolean;
  query?: boolean;
  remark?: string;
  fkTableName?: string;
  fkTableNameClass?: string;
  fkTableNamePackage?: string;
  fkCol?: GenTableColumnVO[];
  fkLabelId?: string;
  fkLabelName?: string;
  colWidth?: number;
  defaultValue?: string;
  dbColumnComment?: string;
  dataType?: string;
  nullable?: boolean | string;
  length?: number;
  precision?: number;
  scale?: number;
}

/** 主子表关系，字段关联由用户明确配置 */
export interface GenTableRelationVO {
  relationId?: Id;
  masterTableId?: Id;
  subTableId?: Id;
  masterColumn?: string;
  subColumn?: string;
  /** one-to-many=一对多；one-to-one=一对一 */
  relationType?: string;
}

/** 完整表配置修改参数 */
export interface GenTableSaveReqVO {
  info: GenTableVO;
  list: GenTableColumnVO[];
  relations: GenTableRelationVO[];
}

/** 表配置分页查询参数 */
export interface GenTablePageReqVO extends PageQuery {
  tableName?: string;
  tableComment?: string;
}

/** 数据库表分页查询参数 */
export interface GenDbTablePageReqVO extends PageQuery {
  tableName?: string;
  tableComment?: string;
}

/** 数据库表与字段信息兼容不同数据源的原生字段 */
export type GenDbTableVO = Record<string, any>;

/** 表配置详情 */
export interface GenTableInfoVO {
  info: GenTableVO;
  list: GenTableColumnVO[];
  relations: GenTableRelationVO[];
}

export type GenSyncColumnVO =
  | string
  | ({ columnName: string } & Record<string, unknown>);

export interface GenSyncResultVO {
  added: GenSyncColumnVO[];
  changed: GenSyncColumnVO[];
  missing: GenSyncColumnVO[];
}

export interface GenPreviewFileVO {
  filePath: string;
  code: string;
}

export interface GenTemplateVO {
  name?: string;
  code?: string;
  value?: string;
  type?: string;
  category?: string;
  description?: string;
  path?: string;
}

export type GenTemplateResultVO =
  | GenTemplateVO[]
  | {
      backend?: GenTemplateVO[];
      frontend?: GenTemplateVO[];
    };

/** 原始下载响应用于读取 Content-Disposition 中的 ZIP 文件名 */
export interface GenDownloadResponse {
  data: Blob;
  headers: Record<string, string | undefined> & {
    get?: (name: string) => string | undefined;
  };
}

export function getGenTablePageApi(params?: GenTablePageReqVO) {
  return requestClient.get<PageResult<GenTableVO>>('/tool/gen/page', { params });
}

export function getGenTableTreeApi() {
  return requestClient.get<GenTableVO[]>('/tool/gen/tree');
}

export function getGenDbTablePageApi(params?: GenDbTablePageReqVO) {
  return requestClient.get<PageResult<GenDbTableVO>>('/tool/gen/db-table/page', {
    params,
  });
}

export function getGenTableApi(id: Id) {
  return requestClient.get<GenTableInfoVO>('/tool/gen/get', { params: { id } });
}

export function getGenTableByNameApi(tableName: string) {
  return requestClient.get<GenTableInfoVO>('/tool/gen/get-by-name', {
    params: { tableName },
  });
}

/** 导入数据库表，tables 为逗号分隔的表名并通过 query 传递 */
export function createGenTableApi(tables: string) {
  return requestClient.post('/tool/gen/create', undefined, {
    params: { tables },
  });
}

export function updateGenTableApi(data: GenTableSaveReqVO) {
  return requestClient.put('/tool/gen/update', data);
}

export function deleteGenTableApi(ids: Id[]) {
  return requestClient.delete('/tool/gen/delete', {
    params: { id: ids.join(',') },
  });
}

export function syncGenTableApi(id: Id) {
  return requestClient.put<GenSyncResultVO>(
    '/tool/gen/sync',
    undefined,
    { params: { id } },
  );
}

export function previewGenTableApi(id: Id) {
  return requestClient.get<GenPreviewFileVO[]>('/tool/gen/preview', {
    params: { id },
  });
}

export function downloadGenTableApi(id: Id) {
  return requestClient.download<GenDownloadResponse>('/tool/gen/download', {
    params: { id },
    responseReturn: 'raw',
  });
}

export function getGenTemplatesApi() {
  return requestClient.get<GenTemplateResultVO>('/tool/gen/templates');
}
