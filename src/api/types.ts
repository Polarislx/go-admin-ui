/**
 * GoAdmin 后端通用契约类型
 *
 * - 统一响应：{ code: 200, data: ..., msg: "...", requestId: "..." }（成功码 200）
 * - 业务错误均为 HTTP 200 + body code（400 业务失败 / 401 会话失效 / 403 无权限 / 500 服务端错误）
 * - 分页请求：query pageIndex / pageSize；分页响应 data: { list, count, pageIndex, pageSize }
 * - 删除：DELETE + query `ids`（多个逗号分隔，后端 Bind query）
 */

/** 全局 ID 类型：后端使用雪花 ID，JSON 序列化为 string，前端全程按 string 处理 */
export type Id = string;

/** 统一响应体（仅 responseReturn: 'body' 或裸请求时需要直接使用） */
export interface GoAdminResponse<T = any> {
  code: number;
  data: T;
  msg: string;
  requestId?: string;
}

/** 分页查询参数 */
export interface PageQuery {
  pageIndex?: number;
  pageSize?: number;
}

/** 分页响应数据 */
export interface PageResult<T> {
  count: number;
  list: T[];
  pageIndex: number;
  pageSize: number;
}
