import type { RawFrame } from '@pickprompt/common/rawFrameSchema';

import type { FrameworkAdapter } from './FrameworkAdapter';

interface Owner {
  name?: string;
  type?: { displayName?: string; name?: string; render?: { name?: string }; type?: { name?: string } };
  _debugOwner?: Owner;
  owner?: Owner;
  _debugSource?: { fileName: string; lineNumber: number; columnNumber?: number };
  _debugStack?: { stack?: string };
  debugStack?: { stack?: string };
}

const MAX_FRAMES = 16;
const FIBER_KEY = '__reactFiber$';
const HAS_POSITION = /:\d+:\d+\)?$/;
const JSX_FACTORY = /\b(jsx|jsxs|jsxDEV|createElement|fakeJSXCallSite)\b/;
const FUNCTION_NAME = /^(?:at )?([^(@]*?)(?: \(|@)/;

const findFiber = (element: Element): Owner | undefined => {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const key = Object.keys(node).find(name => name.startsWith(FIBER_KEY));
    if (key) return (node as unknown as Record<string, Owner>)[key];
  }
};

const nameOf = (owner: Owner | undefined) => {
  const type = owner?.type;
  return owner?.name ?? type?.displayName ?? type?.name ?? type?.render?.name ?? type?.type?.name;
};

const isFactory = (line: string) => JSX_FACTORY.test(FUNCTION_NAME.exec(line)?.[1] ?? '');

const callSite = (stack: string | undefined) =>
  stack
    ?.split('\n')
    .map(line => line.trim())
    .find(line => HAS_POSITION.test(line) && !isFactory(line));

const toFrame = (node: Owner, owner: Owner | undefined): RawFrame | undefined => {
  const component = nameOf(owner);
  const source = node._debugSource;
  if (source) {
    const location = { file: source.fileName, line: source.lineNumber, column: source.columnNumber };
    return { component, location };
  }
  const stack = callSite((node._debugStack ?? node.debugStack)?.stack);
  if (stack) return { component, stack };
  if (component) return { component };
};

export const reactAdapter: FrameworkAdapter = {
  name: 'react',
  collect: element => {
    let node = findFiber(element);
    if (!node) return undefined;
    const frames: RawFrame[] = [];
    while (node && frames.length < MAX_FRAMES) {
      const owner: Owner | undefined = node._debugOwner ?? node.owner;
      const frame = toFrame(node, owner);
      if (frame) frames.push(frame);
      node = owner;
    }
    return frames;
  },
};
