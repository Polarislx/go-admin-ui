import type { SysApiVO } from '#/api/system/api';

export type ParameterLocation = 'cookie' | 'header' | 'path' | 'query';
export type RequestContentType =
  | 'form-data'
  | 'json'
  | 'none'
  | 'urlencoded';
export type SchemaFieldKind =
  | 'array'
  | 'boolean'
  | 'date'
  | 'datetime'
  | 'enum'
  | 'file'
  | 'json'
  | 'number'
  | 'object'
  | 'string';

export interface OpenApiSchema {
  $ref?: string;
  additionalProperties?: boolean | OpenApiSchema;
  allOf?: OpenApiSchema[];
  anyOf?: OpenApiSchema[];
  default?: any;
  description?: string;
  enum?: any[];
  example?: any;
  format?: string;
  items?: OpenApiSchema;
  oneOf?: OpenApiSchema[];
  properties?: Record<string, OpenApiSchema>;
  required?: string[];
  type?: string;
  [key: string]: any;
}

export type OpenApiParameter = Omit<OpenApiSchema, 'required'> & {
  collectionFormat?: 'csv' | 'multi' | 'pipes' | 'ssv' | 'tsv';
  explode?: boolean;
  in: string;
  name: string;
  required?: boolean;
  schema?: OpenApiSchema;
  style?: string;
};

export interface OpenApiOperation {
  consumes?: string[];
  description?: string;
  operationId?: string;
  parameters?: OpenApiParameter[];
  requestBody?: {
    content?: Record<string, { schema?: OpenApiSchema }>;
    required?: boolean;
  };
  responses?: Record<string, any>;
  summary?: string;
  tags?: string[];
}

export interface OpenApiDocument {
  basePath?: string;
  consumes?: string[];
  definitions?: Record<string, OpenApiSchema>;
  paths?: Record<string, Record<string, OpenApiOperation>>;
  swagger?: string;
  [key: string]: any;
}

export interface SystemApiItem extends SysApiVO {
  description: string;
  group: string;
  hasOpenApi: boolean;
  key: string;
  method: string;
  name: string;
  operation?: OpenApiOperation;
  path: string;
}

export interface ApiSchemaField {
  children?: ApiSchemaField[];
  collectionFormat?: OpenApiParameter['collectionFormat'];
  defaultValue?: any;
  description?: string;
  enumOptions?: { label: string; value: any }[];
  example?: any;
  explode?: boolean;
  itemField?: ApiSchemaField;
  kind: SchemaFieldKind;
  location: ParameterLocation | 'body' | 'formData';
  multiple?: boolean;
  name: string;
  required: boolean;
  schema: OpenApiSchema;
  style?: string;
}

export interface SystemApiDefinition {
  body?: ApiSchemaField;
  bodyRequired: boolean;
  contentType: RequestContentType;
  formFields: ApiSchemaField[];
  hasOpenApi: boolean;
  item: SystemApiItem;
  parameters: Record<ParameterLocation, ApiSchemaField[]>;
}

export function normalizeApiPath(path: string) {
  const normalized = path
    .replace(/:([A-Za-z0-9_]+)(?=\/|$)/g, '{$1}')
    .replace(/\/{2,}/g, '/');
  return normalized.length > 1 ? normalized.replace(/\/$/, '') : normalized;
}

export function findOpenApiOperation(
  document: OpenApiDocument | undefined,
  method: string,
  path: string,
) {
  if (!document?.paths) return undefined;
  const target = normalizeApiPath(path);
  for (const [documentPath, pathItem] of Object.entries(document.paths)) {
    if (normalizeApiPath(documentPath) !== target) continue;
    return pathItem?.[method.toLowerCase()];
  }
  return undefined;
}

function fallbackGroup(path: string) {
  const segments = path.split('/').filter(Boolean);
  const prefixIndex = segments.findIndex(
    (segment) => segment === 'admin' || segment === 'app',
  );
  return segments[prefixIndex >= 0 ? prefixIndex + 1 : 0] || '未分组';
}

export function toSystemApiItem(
  api: SysApiVO,
  document?: OpenApiDocument,
): SystemApiItem {
  const method = String(api.action || 'GET').toUpperCase();
  const path = String(api.path || '/');
  const operation = findOpenApiOperation(document, method, path);
  return {
    ...api,
    description: operation?.description || operation?.summary || api.title || '',
    group: operation?.tags?.[0] || fallbackGroup(path),
    hasOpenApi: Boolean(operation),
    key: String(api.id ?? `${method} ${path}`),
    method,
    name: api.title || operation?.summary || operation?.operationId || path,
    operation,
    path,
  };
}

function pointerValue(document: OpenApiDocument, ref: string) {
  if (!ref.startsWith('#/')) return undefined;
  return ref
    .slice(2)
    .split('/')
    .reduce<any>((value, part) => {
      const key = decodeURIComponent(part.replaceAll('~1', '/').replaceAll('~0', '~'));
      return value?.[key];
    }, document);
}

function mergeSchemas(base: OpenApiSchema, extra: OpenApiSchema): OpenApiSchema {
  return {
    ...base,
    ...extra,
    properties: {
      ...(base.properties || {}),
      ...(extra.properties || {}),
    },
    required: [...new Set([...(base.required || []), ...(extra.required || [])])],
  };
}

export function resolveOpenApiSchema(
  document: OpenApiDocument,
  schema: OpenApiSchema = {},
  seen: Set<string> = new Set(),
  depth = 0,
): OpenApiSchema {
  if (depth > 20) return { type: 'object', description: '引用层级过深' };
  if (schema.$ref) {
    if (seen.has(schema.$ref)) {
      return { type: 'object', description: '循环引用，请使用原始 JSON 编辑' };
    }
    const target = pointerValue(document, schema.$ref);
    if (!target) return { type: 'object', description: `无法解析 ${schema.$ref}` };
    const nextSeen = new Set(seen).add(schema.$ref);
    return resolveOpenApiSchema(
      document,
      mergeSchemas(target, { ...schema, $ref: undefined }),
      nextSeen,
      depth + 1,
    );
  }

  let resolved = { ...schema };
  for (const part of schema.allOf || []) {
    resolved = mergeSchemas(
      resolved,
      resolveOpenApiSchema(document, part, new Set(seen), depth + 1),
    );
  }
  delete resolved.allOf;

  const variants = resolved.oneOf || resolved.anyOf;
  if (variants?.length) {
    const first = resolveOpenApiSchema(document, variants[0], new Set(seen), depth + 1);
    const rest = { ...resolved };
    delete rest.oneOf;
    delete rest.anyOf;
    resolved = mergeSchemas(first, rest);
  }
  return resolved;
}

export function schemaToField(
  document: OpenApiDocument,
  name: string,
  source: OpenApiSchema,
  options: {
    collectionFormat?: OpenApiParameter['collectionFormat'];
    explode?: boolean;
    location?: ApiSchemaField['location'];
    required?: boolean;
    style?: string;
  } = {},
  depth = 0,
): ApiSchemaField {
  const schema = resolveOpenApiSchema(document, source);
  const location = options.location || 'body';
  const field: ApiSchemaField = {
    collectionFormat: options.collectionFormat,
    defaultValue: schema.default,
    description: schema.description,
    enumOptions: schema.enum?.map((value) => ({
      label: String(value),
      value,
    })),
    example: schema.example,
    explode: options.explode,
    kind: 'json',
    location,
    name,
    required: options.required === true,
    schema,
    style: options.style,
  };

  if (schema.enum?.length) {
    field.kind = 'enum';
    return field;
  }
  if (schema.type === 'file' || schema.format === 'binary') {
    field.kind = 'file';
    return field;
  }
  if (schema.type === 'integer' || schema.type === 'number') {
    field.kind = 'number';
    return field;
  }
  if (schema.type === 'boolean') {
    field.kind = 'boolean';
    return field;
  }
  if (
    schema.type === 'string' ||
    (!schema.type && !schema.properties && !schema.additionalProperties && !schema.items)
  ) {
    field.kind =
      schema.format === 'date'
        ? 'date'
        : schema.format === 'date-time'
          ? 'datetime'
          : 'string';
    return field;
  }
  if (schema.type === 'array' || (!schema.type && schema.items)) {
    field.kind = 'array';
    field.itemField = schemaToField(
      document,
      name,
      schema.items || {},
      { location },
      depth + 1,
    );
    field.multiple = true;
    return field;
  }
  if (
    schema.type === 'object' ||
    (!schema.type && (schema.properties || schema.additionalProperties))
  ) {
    if (depth >= 6 || schema.additionalProperties || !schema.properties) {
      field.kind = 'json';
      return field;
    }
    field.kind = 'object';
    field.children = Object.entries(schema.properties).map(([childName, child]) =>
      schemaToField(document, childName, child, {
        location,
        required: schema.required?.includes(childName),
      }, depth + 1),
    );
  }
  return field;
}

function parameterToField(document: OpenApiDocument, parameter: OpenApiParameter) {
  return schemaToField(
    document,
    parameter.name,
    parameter.schema || ({ ...parameter, required: undefined } as OpenApiSchema),
    {
      collectionFormat: parameter.collectionFormat,
      explode: parameter.explode,
      location: parameter.in as ApiSchemaField['location'],
      required: parameter.required,
      style: parameter.style,
    },
  );
}

function selectContentType(consumes: string[], hasBody: boolean): RequestContentType {
  if (consumes.some((item) => item.includes('multipart/form-data'))) return 'form-data';
  if (consumes.some((item) => item.includes('x-www-form-urlencoded'))) return 'urlencoded';
  if (hasBody || consumes.some((item) => item.includes('application/json'))) return 'json';
  return 'none';
}

function createFallbackPathFields(path: string): ApiSchemaField[] {
  const names = new Set<string>();
  for (const match of path.matchAll(/:([A-Za-z_][\w-]*)|\{([^}]+)\}/g)) {
    const name = match[1] || match[2];
    if (name) names.add(name);
  }
  return [...names].map((name) => ({
    description: 'Path 参数',
    kind: 'string' as const,
    location: 'path' as const,
    name,
    required: true,
    schema: { type: 'string' },
  }));
}

export function createSystemApiDefinition(
  item: SystemApiItem,
  document?: OpenApiDocument,
): SystemApiDefinition {
  let operation = item.operation;
  const parameters: Record<ParameterLocation, ApiSchemaField[]> = {
    cookie: [],
    header: [],
    path: [],
    query: [],
  };
  const formFields: ApiSchemaField[] = [];
  let body: ApiSchemaField | undefined;
  let bodyRequired = false;

  if (operation && document) {
    for (const parameter of operation.parameters || []) {
      if (parameter.in === 'body') {
        body = schemaToField(document, 'body', parameter.schema || {}, {
          location: 'body',
          required: parameter.required,
        });
        bodyRequired = parameter.required === true;
      } else if (parameter.in === 'formData') {
        formFields.push(parameterToField(document, parameter));
      } else if (parameter.in in parameters) {
        parameters[parameter.in as ParameterLocation].push(
          parameterToField(document, parameter),
        );
      }
    }

    if (operation.requestBody?.content) {
      const entries = Object.entries(operation.requestBody.content);
      const selected =
        entries.find(([type]) => type.includes('application/json')) ||
        entries.find(([type]) => type.includes('multipart/form-data')) ||
        entries.find(([type]) => type.includes('x-www-form-urlencoded')) ||
        entries[0];
      if (selected) {
        const [requestContentType, content] = selected;
        const requestSchema = resolveOpenApiSchema(document, content.schema || {});
        bodyRequired = operation.requestBody.required === true;
        if (requestContentType.includes('form')) {
          for (const [name, schema] of Object.entries(requestSchema.properties || {})) {
            formFields.push(
              schemaToField(document, name, schema, {
                location: 'formData',
                required: requestSchema.required?.includes(name),
              }),
            );
          }
        } else {
          body = schemaToField(document, 'body', content.schema || {}, {
            location: 'body',
            required: operation.requestBody.required,
          });
        }
        operation = { ...operation, consumes: [requestContentType] };
      }
    }
  }

  const consumes = operation?.consumes || document?.consumes || [];
  let contentType = selectContentType(consumes, Boolean(body));
  if (formFields.length) {
    contentType = formFields.some((field) => field.kind === 'file')
      ? 'form-data'
      : selectContentType(consumes, false) === 'form-data'
        ? 'form-data'
        : 'urlencoded';
  }
  if (
    !body &&
    !formFields.length &&
    !['form-data', 'urlencoded'].includes(contentType) &&
    ['POST', 'PUT', 'PATCH'].includes(item.method)
  ) {
    body = schemaToField(document || {}, 'body', { type: 'object' });
    contentType = 'json';
  }

  if (!parameters.header.some((field) => field.name.toLowerCase() === 'authorization')) {
    parameters.header.unshift({
      description: '留空使用当前登录 Token；填写后仅覆盖本次请求，不触发自动刷新',
      kind: 'string',
      location: 'header',
      name: 'Authorization',
      required: false,
      schema: { type: 'string' },
    });
  }

  const definedPathNames = new Set(parameters.path.map((field) => field.name));
  for (const field of createFallbackPathFields(item.path)) {
    if (!definedPathNames.has(field.name)) parameters.path.push(field);
  }

  return {
    body,
    bodyRequired,
    contentType,
    formFields,
    hasOpenApi: Boolean(operation),
    item,
    parameters,
  };
}

function cloneValue<T>(value: T): T {
  return value === undefined ? value : JSON.parse(JSON.stringify(value));
}

export function createInitialValue(field: ApiSchemaField): any {
  const preset = field.defaultValue !== undefined ? field.defaultValue : field.example;
  if (preset !== undefined) return cloneValue(preset);
  if (field.kind === 'object') {
    return Object.fromEntries(
      (field.children || []).map((child) => [child.name, createInitialValue(child)]),
    );
  }
  if (field.kind === 'array') return [];
  return undefined;
}

export function createParameterValues(fields: ApiSchemaField[]) {
  return Object.fromEntries(fields.map((field) => [field.name, createInitialValue(field)]));
}
