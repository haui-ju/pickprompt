import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';

import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import type { SavedAttachment } from '@pickprompt/common/savedAttachmentSchema';

const MAX_NAME = 80;
const UNSAFE = /[^\w.-]/g;

const KIND_FOLDER = { image: 'images', file: 'files' } as const;

const safeName = (name: string) =>
  basename(name.replaceAll('\\', '/')).replace(UNSAFE, '_').replace(/^\.+/, '_').slice(-MAX_NAME);

/** Writes the attachments of a request under `images/` or `files/` of its history folder. */
export const saveAttachments = (cwd: string, dir: string, attachments: AttachmentInput[]): SavedAttachment[] =>
  attachments.map((attachment, index) => {
    const kind = attachment.mime.startsWith('image/') ? 'image' : 'file';
    const prefix = attachment.pick ? `pick${attachment.pick}-` : '';
    const folder = join(dir, KIND_FOLDER[kind]);
    mkdirSync(folder, { recursive: true });
    const file = join(folder, `${prefix}${index + 1}-${safeName(attachment.name)}`);
    writeFileSync(file, Buffer.from(attachment.data, 'base64'));
    return { name: attachment.name, kind, path: relative(cwd, file), pick: attachment.pick };
  });
