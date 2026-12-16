export interface SourceFrame {
  component?: string;
  location?: { file: string; line?: number; column?: number };
  stack?: string;
}

export interface PickedElement {
  tag: string;
  selector?: string;
  text?: string;
  classes?: string[];
}

export declare const primitives: {
  buildSelector: (element: Element) => string;
  describeElement: (element: Element) => PickedElement;
  collectFrames: (element: Element) => SourceFrame[];
};
