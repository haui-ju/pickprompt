import type { FrameworkAdapter } from './FrameworkAdapter';

interface Instance {
  type?: { name?: string; __name?: string; __file?: string };
  parent?: Instance | null;
}

export const vueAdapter: FrameworkAdapter = {
  name: 'vue',
  collect: element => {
    let instance = (element as { __vueParentComponent?: Instance }).__vueParentComponent;
    if (!instance) return undefined;
    const frames = [];
    for (; instance && frames.length < 16; instance = instance.parent ?? undefined) {
      const { __file: file, __name, name } = instance.type ?? {};
      const component = __name ?? name ?? file?.match(/([^/\\]+)\.\w+$/)?.[1];
      if (file) frames.push({ component, location: { file } });
    }
    return frames;
  },
};
