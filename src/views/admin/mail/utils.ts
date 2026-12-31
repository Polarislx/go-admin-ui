import DOMPurify from 'dompurify';

/** 邮件 HTML 展示前统一净化，移除脚本、事件处理器、危险 URL 及远程资源加载。 */
export function sanitizeMailHtml(html?: string): string {
  return DOMPurify.sanitize(html ?? '', {
    USE_PROFILES: { html: true },
    FORBID_TAGS: [
      'base',
      'embed',
      'form',
      'iframe',
      'link',
      'object',
      'script',
      'style',
    ],
    FORBID_ATTR: [
      'background',
      'data',
      'poster',
      'src',
      'srcdoc',
      'srcset',
      'style',
    ],
  });
}

const mailParamPattern = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function isValidMailParam(param: string): boolean {
  return mailParamPattern.test(param);
}

/** 与后端一致提取全部 {name} 占位符并去重，再单独校验变量名。 */
export function extractMailParams(
  title?: string,
  content?: string,
): string[] {
  const params = new Set<string>();
  const pattern = /\{([^{}]*)\}/g;
  for (const source of [title, content]) {
    for (const match of (source ?? '').matchAll(pattern)) {
      if (match[1] !== undefined) params.add(match[1]);
    }
  }
  return [...params];
}

export function normalizeMailRecipients(recipients: string[]): string[] {
  return recipients.map((item) => item.trim()).filter(Boolean);
}

export function isValidMailRecipient(recipient: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient);
}
