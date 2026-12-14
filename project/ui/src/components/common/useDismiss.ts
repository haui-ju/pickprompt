import { useLayoutEffect, useRef } from 'preact/hooks';

const LAYERS_KEY = Symbol.for('pickprompt.layers');
const shared = globalThis as { [LAYERS_KEY]?: object[] };
const openLayers = (shared[LAYERS_KEY] ??= []);

export const useDismiss = (open: boolean, onDismiss: () => void) => {
  const box = useRef<HTMLDivElement>(null);
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;

  useLayoutEffect(() => {
    const element = box.current;
    if (!open || !element) return;
    const root = element.getRootNode() as Document | ShadowRoot;
    const opener = root.activeElement as HTMLElement | null;
    const layer = {};
    openLayers.push(layer);
    element.focus();

    const onPointerDown = (event: Event) => {
      if (openLayers.at(-1) === layer && !event.composedPath().includes(element)) dismiss.current();
    };
    const onKeyDown = (event: Event) => {
      if (openLayers.at(-1) === layer && (event as KeyboardEvent).key === 'Escape') dismiss.current();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);

    return () => {
      openLayers.splice(openLayers.indexOf(layer), 1);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      const active = root.activeElement;
      if (!active || active === document.body || element.contains(active))
        opener?.focus({ focusVisible: false } as FocusOptions);
    };
  }, [open]);

  return box;
};
