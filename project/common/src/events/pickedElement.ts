import type { SourceLocation } from '../element-source/sourceLocationSchema';
import type { Selection } from './selectionSchema';

export interface PickedElement {
  tag: string;
  selector: string;
  text?: string;
  classes?: string[];
  source?: SourceLocation;
  selection?: Selection;
  styles?: Record<string, string>;
}
