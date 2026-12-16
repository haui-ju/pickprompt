export interface InstallTarget {
  id: string;
  name: string;
  dependencies: string[];
  markers: string[];
  form: 'jsx-body' | 'module' | 'html';
  entries: string[];
  htmlEntry?: string;
  create?: string[];
  stub?: string;
  env?: 'process.env' | 'import.meta.env';
  condition: string;
  scriptAttributes?: string;
  builds?: string[];
  warning?: string;
}
