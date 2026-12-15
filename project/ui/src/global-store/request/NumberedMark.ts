export interface NumberedMark {
  element: Element;
  label: string;
  state: 'insert' | 'done' | 'error';
}
