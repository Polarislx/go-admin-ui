import type { SystemApiDebugRequest } from '#/api/development-tools/system-api';

import type {
  ApiSchemaField,
  ParameterLocation,
  SystemApiDefinition,
} from './openapi';

export interface SystemApiRequestValues {
  body: any;
  form: Record<string, any>;
  parameters: Record<ParameterLocation, Record<string, any>>;
  rawBody: string;
  rawMode: boolean;
}

function isEmpty(value: any): boolean {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

function hasObjectValue(value: any): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return !isEmpty(value);
  }
  return Object.values(value).some((item) => hasObjectValue(item));
}

function validateField(field: ApiSchemaField, value: any, path: string): string[] {
  const emptyOptionalObject =
    !field.required && field.kind === 'object' && !hasObjectValue(value);
  if (isEmpty(value) || emptyOptionalObject) {
    return field.required ? [`${path}为必填项`] : [];
  }
  if (field.kind === 'number' && Number.isNaN(Number(value))) {
    return [`${path}必须是数字`];
  }
  if (field.kind === 'array') {
    if (!Array.isArray(value)) return [`${path}必须是数组`];
    return value.flatMap((item, index) =>
      field.itemField ? validateField(field.itemField, item, `${path}[${index}]`) : [],
    );
  }
  if (field.kind === 'object') {
    if (typeof value !== 'object' || Array.isArray(value)) {
      return [`${path}必须是对象`];
    }
    return (field.children || []).flatMap((child) =>
      validateField(child, value[child.name], `${path}.${child.name}`),
    );
  }
  if (field.kind === 'file') {
    const files = Array.isArray(value) ? value : [value];
    if (files.some((file) => !(file instanceof File))) {
      return [`${path}必须选择真实文件`];
    }
  }
  return [];
}

function cleanValue(value: any): any {
  if (Array.isArray(value)) {
    const items = value.map(cleanValue).filter((item) => item !== undefined);
    return items.length ? items : undefined;
  }
  if (value instanceof File || value instanceof Blob) return value;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value)
      .map(([key, item]) => [key, cleanValue(item)] as const)
      .filter(([, item]) => item !== undefined);
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  return isEmpty(value) ? undefined : value;
}

function appendQueryValue(
  query: URLSearchParams,
  field: ApiSchemaField,
  value: any,
) {
  const values = Array.isArray(value) ? value : [value];
  const serialized = values.map((item) =>
    typeof item === 'object' && !(item instanceof Blob)
      ? JSON.stringify(item)
      : String(item),
  );
  const separators = { csv: ',', pipes: '|', ssv: ' ', tsv: '\t' } as const;
  const multiple =
    field.collectionFormat === 'multi' ||
    (field.style === 'form' && field.explode !== false) ||
    (!field.collectionFormat && field.style === 'form' && field.explode === undefined);
  if (multiple && Array.isArray(value)) {
    for (const item of serialized) query.append(field.name, item);
    return;
  }
  const separator = field.collectionFormat
    ? separators[field.collectionFormat as keyof typeof separators] || ','
    : ',';
  query.append(field.name, serialized.join(separator));
}

function buildPath(path: string, fields: ApiSchemaField[], values: Record<string, any>) {
  let result = path;
  for (const field of fields) {
    const value = values[field.name];
    if (isEmpty(value)) continue;
    const encoded = encodeURIComponent(String(value));
    result = result
      .replace(new RegExp(`\\{${escapeRegExp(field.name)}\\}`, 'g'), encoded)
      .replace(
        new RegExp(`:${escapeRegExp(field.name)}(?=/|$)`, 'g'),
        encoded,
      );
  }
  if (/\{[^}]+\}|:[A-Za-z0-9_]+(?=\/|$)/.test(result)) {
    throw new Error('仍有 Path 参数未填写');
  }
  return result;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanHeaders(headers: Record<string, string>) {
  for (const name of Object.keys(headers)) {
    if (['connection', 'content-length', 'content-type', 'host'].includes(name.toLowerCase())) {
      delete headers[name];
    }
  }
}

export function buildSystemApiRequest(
  definition: SystemApiDefinition,
  values: SystemApiRequestValues,
): SystemApiDebugRequest {
  const errors: string[] = [];
  for (const location of ['path', 'query', 'header', 'cookie'] as const) {
    for (const field of definition.parameters[location]) {
      errors.push(
        ...validateField(
          field,
          values.parameters[location][field.name],
          `${location}.${field.name}`,
        ),
      );
    }
  }
  for (const field of definition.formFields) {
    errors.push(...validateField(field, values.form[field.name], field.name));
  }

  let body = cleanValue(values.body);
  if (definition.body && definition.contentType === 'json') {
    if (values.rawMode && values.rawBody.trim()) {
      try {
        body = JSON.parse(values.rawBody);
      } catch (error) {
        throw new Error(`请求体 JSON 解析错误：${(error as Error).message}`);
      }
    } else if (!values.rawMode) {
      if (
        definition.bodyRequired &&
        body === undefined &&
        definition.body.kind === 'object' &&
        values.body &&
        typeof values.body === 'object' &&
        !Array.isArray(values.body)
      ) {
        body = {};
      }
      errors.push(...validateField(definition.body, body, 'body'));
    }
    if (definition.bodyRequired && body === undefined) errors.push('请求体为必填项');
  }
  if (errors.length) throw new Error(errors[0]);

  const path = buildPath(
    definition.item.path,
    definition.parameters.path,
    values.parameters.path,
  );
  const query = new URLSearchParams();
  for (const field of definition.parameters.query) {
    const value = cleanValue(values.parameters.query[field.name]);
    if (value !== undefined) appendQueryValue(query, field, value);
  }
  const queryString = query.toString();

  const headers: Record<string, string> = {};
  for (const field of definition.parameters.header) {
    const value = cleanValue(values.parameters.header[field.name]);
    if (value !== undefined) {
      headers[field.name] = Array.isArray(value) ? value.join(',') : String(value);
    }
  }
  const cookies = definition.parameters.cookie
    .map((field) => {
      const value = cleanValue(values.parameters.cookie[field.name]);
      return value === undefined ? '' : `${field.name}=${String(value)}`;
    })
    .filter(Boolean);
  if (cookies.length) headers.Cookie = cookies.join('; ');

  const authorizationName = Object.keys(headers).find(
    (name) => name.toLowerCase() === 'authorization',
  );
  const manualAuthorization = Boolean(headers[authorizationName || '']?.trim());
  cleanHeaders(headers);

  let requestBody: unknown;
  if (definition.contentType === 'json') {
    headers['Content-Type'] = 'application/json';
    requestBody = body;
  } else if (definition.contentType === 'urlencoded') {
    const form = new URLSearchParams();
    for (const field of definition.formFields) {
      const value = cleanValue(values.form[field.name]);
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const item of value) form.append(field.name, String(item));
      } else {
        form.append(
          field.name,
          typeof value === 'object' ? JSON.stringify(value) : String(value),
        );
      }
    }
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    requestBody = form;
  } else if (definition.contentType === 'form-data') {
    const form = new FormData();
    try {
      for (const field of definition.formFields) {
        const value = cleanValue(values.form[field.name]);
        if (value === undefined) continue;
        const items = Array.isArray(value) ? value : [value];
        for (const item of items) {
          form.append(
            field.name,
            item instanceof Blob
              ? item
              : typeof item === 'object'
                ? JSON.stringify(item)
                : String(item),
          );
        }
      }
    } catch (error) {
      throw new Error(`文件上传参数构建失败：${(error as Error).message}`);
    }
    // 浏览器自动生成 multipart boundary，禁止手工设置 Content-Type。
    requestBody = form;
  }

  return {
    body: requestBody,
    headers,
    manualAuthorization,
    method: definition.item.method,
    path: `${path}${queryString ? `?${queryString}` : ''}`,
  };
}
