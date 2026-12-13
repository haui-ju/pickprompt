import { captureElement } from './captureElement';
import { visibleTarget } from './visibleTarget';

window.__pp!.capture = element => captureElement(visibleTarget(element), devicePixelRatio);
