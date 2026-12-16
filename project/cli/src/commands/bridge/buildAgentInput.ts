export interface BridgeEvent {
  id: string;
  template: string;
  rules: string;
  [key: string]: unknown;
}

const HOW_TO_ANSWER = `Responde con un texto corto: lo que escribas en la salida estándar se muestra en la página.
Si no puedes hacerlo, termina con código de salida distinto de cero y di el motivo.
No ejecutes comandos de git. Las rutas de adjuntos son relativas a la raíz del proyecto.
Si el evento trae picks, atiende todos y añade un bloque \`\`\`picks con una línea "N done|error|answer | qué hiciste".`;

export const buildAgentInput = ({ rules, ...event }: BridgeEvent) =>
  `Un usuario eligió un elemento en el navegador y envió este pedido sobre el proyecto actual.

## Reglas

${rules}

## Cómo responder

${HOW_TO_ANSWER}

## Pedido

${JSON.stringify(event, null, 2)}
`;
