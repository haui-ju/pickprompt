import type { InstallTarget } from './InstallTarget';

const SCRIPT_EXTENSIONS = ['tsx', 'ts', 'jsx', 'js'];

const withExtensions = (...paths: string[]) =>
  paths.flatMap(path => SCRIPT_EXTENSIONS.map(extension => `${path}.${extension}`));

const NODE_CONDITION = 'process.env.NODE_ENV === "development"';

const manual = (id: string, name: string, ...dependencies: string[]): InstallTarget => ({
  id,
  name,
  dependencies,
  markers: [],
  form: 'manual',
  entries: [],
  env: 'import.meta.env',
  condition: 'import.meta.env.DEV',
});

export const INSTALL_TARGETS: InstallTarget[] = [
  {
    id: 'next-app',
    name: 'Next (App Router)',
    dependencies: ['next'],
    markers: ['app/layout.tsx', 'src/app/layout.tsx'],
    form: 'jsx-body',
    entries: withExtensions('app/layout', 'src/app/layout'),
    env: 'process.env',
    condition: NODE_CONDITION,
  },
  {
    id: 'next-pages',
    name: 'Next (Pages Router)',
    dependencies: ['next'],
    markers: [],
    form: 'jsx-body',
    entries: withExtensions('pages/_document', 'src/pages/_document'),
    env: 'process.env',
    condition: NODE_CONDITION,
  },
  manual('nuxt', 'Nuxt', 'nuxt'),
  manual('sveltekit', 'SvelteKit', '@sveltejs/kit'),
  manual('astro', 'Astro', 'astro'),
  manual('react-router', 'React Router o Remix', '@react-router/dev', '@remix-run/dev'),
  manual('qwik', 'Qwik', '@builder.io/qwik', '@qwik.dev/core'),
  manual('solidstart', 'SolidStart', '@solidjs/start'),
  manual('gatsby', 'Gatsby', 'gatsby'),
  manual('angular', 'Angular', '@angular/core'),
  {
    id: 'vite',
    name: 'Vite',
    dependencies: ['vite'],
    markers: ['vite.config.ts', 'vite.config.js', 'vite.config.mjs'],
    form: 'module',
    entries: withExtensions('src/main', 'src/index', 'resources/js/app'),
    htmlEntry: 'index.html',
    env: 'import.meta.env',
    condition: 'import.meta.env.DEV',
  },
];
