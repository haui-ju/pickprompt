import { buildTemplate } from './buildTemplate';

export const standardTemplate = buildTemplate({
  name: 'Normal',
  icon: 'edit',
  order: 1,
  isDefault: true,
  rules: [
    '- Haz el cambio en el código.',
    '- Responde done con una frase de lo que cambió y, bajo "## Archivos", la lista de archivos tocados.',
  ],
});
