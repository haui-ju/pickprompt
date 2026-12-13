export interface LocalReader {
  read: (url: string) => Promise<string>;
  post: (url: string, body: unknown) => Promise<unknown>;
}
