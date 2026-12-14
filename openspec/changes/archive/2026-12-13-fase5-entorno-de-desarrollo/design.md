# Design

- **Orquestación:** `pnpm dev` hace `pnpm build` y luego `pnpm --parallel` sobre los scripts `dev*` de `ui` y `examples/app`. Sin dependencias nuevas (se evaluó `concurrently`: innecesaria con el filtro por regex de pnpm).
- **Servidor:** `pickprompt serve` del CLI compilado, en el directorio de `examples/app`. El puerto sale de `.pickprompt/config.yaml`, que escribe `dev/writeDevConfig.ts` (el servidor exporta TypeScript sin extensiones y Node no lo ejecuta directo).
- **Agente simulado:** `dev/startDevAgent.ts` lee `.pickprompt/session.json` y usa `startFakeAgent`; espera 1,2 s para que se vean los estados.
- **Overlay en Next:** `layout.tsx` carga `overlay.js` solo si `NODE_ENV` es `development`.
- **Se queda en `more/basic`:** las pruebas de CSP estricta y del loader, porque Next inyecta scripts en línea que una CSP estricta bloquearía. Desviación de F5.4 original asumida.
- **Ignorados:** `examples/more`, `.next`.
