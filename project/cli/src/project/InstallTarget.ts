export interface InstallTarget {
  id: string;
  name: string;
  dependencies: string[];
  markers: string[];
  form: 'jsx-body' | 'module' | 'manual';
  entries: string[];
  htmlEntry?: string;
  env: 'process.env' | 'import.meta.env';
  condition: string;
}
