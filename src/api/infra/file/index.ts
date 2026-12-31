import { requestClient } from '#/api/request';

/** 文件上传结果（字段为后端蛇形命名） */
export interface FileUploadResultVO {
  size?: number;
  path?: string;
  full_path?: string;
  name?: string;
  type?: string;
}

/**
 * 上传单张图片（type=1）
 */
export function uploadFileApi(file: Blob | File) {
  return requestClient.upload<FileUploadResultVO>('/infra/file/upload', {
    file,
    type: '1',
  });
}
