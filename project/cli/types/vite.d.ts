/** Vite plugin that writes file, line and column on every HTML element while the dev server runs. */
declare const pickprompt: () => {
  name: string;
  apply: 'serve';
  enforce: 'pre';
  configResolved: (config: { root: string }) => void;
  transform: (code: string, id: string) => { code: string; map: null } | undefined;
};

export default pickprompt;
