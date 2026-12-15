import { captureElement, visibleTarget } from '../lib/capture';

window.__pp!.capture = element => captureElement(visibleTarget(element), devicePixelRatio);
