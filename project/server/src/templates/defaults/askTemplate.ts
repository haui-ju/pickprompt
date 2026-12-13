import { buildTemplate } from './buildTemplate';

export const askTemplate = buildTemplate({
  name: 'Preguntar',
  icon: 'ask',
  order: 2,
  rules: [
    '- No modifiques ningún archivo ni ejecutes nada que cambie el proyecto.',
    '- Si el pedido exige un cambio, explica cómo se haría y di que se envíe en modo Normal.',
    '- Responde answer, en unas 150 palabras como máximo y en este orden, omitiendo lo que no aplique:',
    '  título, conclusión de una frase, tabla de hasta 6 filas, explicación de hasta 3 líneas,',
    '  detalle (endpoint o código, hasta 10 líneas) y archivos (hasta 4).',
  ],
});
