import type { PickedElement } from '@pickprompt/common/pickedElement';

const LOCATE_WAIT_MS = 500;

export const waitForSource = (locating: Promise<PickedElement['source']>) =>
  Promise.race([locating, new Promise<undefined>(resolve => setTimeout(resolve, LOCATE_WAIT_MS))]);
