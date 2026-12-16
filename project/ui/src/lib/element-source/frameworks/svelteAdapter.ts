import type { FrameworkAdapter } from './FrameworkAdapter';

interface Meta {
  __svelte_meta?: { loc?: { file: string; line: number; column: number } };
}

export const svelteAdapter: FrameworkAdapter = {
  name: 'svelte',
  collect: element => {
    for (let node: Element | null = element; node; node = node.parentElement) {
      const loc = (node as Meta).__svelte_meta?.loc;
      if (loc) return [{ component: loc.file.match(/([^/\\]+)\.\w+$/)?.[1], location: loc }];
    }
  },
};
