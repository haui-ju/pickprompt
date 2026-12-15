export const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export const readBody = (source: string) => (FRONT_MATTER.exec(source)?.[2] ?? source).trim();
