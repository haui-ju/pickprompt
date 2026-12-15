import { addAttachment } from './addAttachment';

export const attachFiles = async (files: File[]) => {
  for (const file of files) await addAttachment(file, file.name);
};
