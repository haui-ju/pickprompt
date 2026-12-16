import type { FrameworkAdapter } from './FrameworkAdapter';

interface Component {
  constructor: { ɵcmp?: { debugInfo?: { className?: string; filePath?: string } } };
}

interface Debug {
  getOwningComponent: (element: Element) => Component | null;
  getHostElement: (component: Component) => Element;
}

export const angularAdapter: FrameworkAdapter = {
  name: 'angular',
  collect: element => {
    const ng = (window as { ng?: Debug }).ng;
    let component = ng?.getOwningComponent?.(element);
    if (!ng || !component) return undefined;
    const frames = [];
    for (; component && frames.length < 16; component = ng.getOwningComponent(ng.getHostElement(component))) {
      const { className, filePath } = component.constructor.ɵcmp?.debugInfo ?? {};
      if (filePath) frames.push({ component: className, location: { file: filePath } });
    }
    return frames;
  },
};
