import type { MailTemplateVO } from '#/api/system/mail';

import { extractMailParams } from '../utils';

export function getTemplateParamNames(template: MailTemplateVO): string[] {
  return [
    ...new Set([
      ...extractMailParams(template.title, template.content),
      ...(template.params ?? []),
    ]),
  ];
}

export function createParamValues(names: string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, '']));
}
