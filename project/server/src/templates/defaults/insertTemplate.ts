import { buildTemplate } from './buildTemplate';

export const insertTemplate = buildTemplate({
  name: 'Insertar',
  icon: 'insert',
  order: 3,
  rules: [
    '- Inserta lo pedido junto al elemento elegido, sin reemplazarlo.',
    '- Reutiliza los componentes y estilos vecinos.',
    '- Responde done con una frase de lo que añadiste y, bajo "## Archivos", la lista de archivos tocados.',
  ],
});
