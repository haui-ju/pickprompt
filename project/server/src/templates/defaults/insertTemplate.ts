import { buildTemplate } from './buildTemplate';

export const insertTemplate = buildTemplate({
  name: 'Insertar',
  icon: 'insert',
  order: 3,
  rules: [
    '- Inserta lo pedido junto al elemento elegido, sin reemplazarlo.',
    '- Si el evento trae position (top, bottom, left, right o center), colócalo en ese lado del elemento; si no, deduce el lugar de lo escrito y, si no está claro, responde question.',
    '- Reutiliza los componentes y estilos vecinos.',
    '- Responde done con una frase de lo que añadiste y, bajo "## Archivos", la lista de archivos tocados.',
  ],
});
