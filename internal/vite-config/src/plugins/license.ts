import type {
  NormalizedOutputOptions,
  OutputBundle,
  OutputChunk,
} from 'rolldown';
import type { PluginOption } from 'vite';

import { readFile } from 'node:fs/promises';
import { EOL } from 'node:os';
import { join } from 'node:path';

import { dateUtil, readPackageJSON } from '@vben/node-utils';

/**
 * 用于注入版权信息
 * @returns
 */

async function viteLicensePlugin(
  root = process.cwd(),
): Promise<PluginOption | undefined> {
  const {
    description = '',
    homepage = '',
    version = '',
  } = await readPackageJSON(root);

  return {
    apply: 'build',
    async buildStart() {
      this.emitFile({
        fileName: 'LICENSE.txt',
        source: await readFile(join(root, 'LICENSE'), 'utf8'),
        type: 'asset',
      });
    },
    enforce: 'post',
    generateBundle: {
      handler: (_options: NormalizedOutputOptions, bundle: OutputBundle) => {
        const date = dateUtil().format('YYYY-MM-DD ');
        const copyrightText = `/*!
  * Vben Admin
  * Version: ${version}
  * Author: vben
  * Copyright (C) 2024 Vben
  * Vben: MIT License. Go Admin UI with TinyMCE: GPL-3.0.
  * See LICENSE.txt, LICENSE-NOTICE.txt and THIRD-PARTY-LICENSES.txt.
  * Description: ${description}
  * Date Created: ${date}
  * Homepage: ${homepage}
  * Contact: ann.vben@gmail.com
*/
              `.trim();

        for (const [, fileContent] of Object.entries(bundle)) {
          if (fileContent.type === 'chunk' && fileContent.isEntry) {
            const chunkContent = fileContent as OutputChunk;
            // 插入版权信息
            const content = chunkContent.code;
            const updatedContent = `${copyrightText}${EOL}${content}`;

            // 更新bundle
            (fileContent as OutputChunk).code = updatedContent;
          }
        }
      },
      order: 'post',
    },
    name: 'vite:license',
  };
}

export { viteLicensePlugin };
