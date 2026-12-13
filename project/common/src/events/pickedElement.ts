import type { SourceLocation } from '../element-source/sourceLocationSchema';

export interface PickedElement {
  tag: string;
  selector: string;
  text?: string;
  classes?: string[];
  source?: SourceLocation;
  styles?: Record<string, string>;
}
