import { captureElement } from './captureElement';

window.__pp!.capture = element => captureElement(element, devicePixelRatio);
