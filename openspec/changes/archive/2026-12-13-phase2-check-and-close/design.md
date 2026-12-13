# Design

## Context

`init` inserta en el layout la línea `{process.env.NODE_ENV === "development" && <script async src="http://localhost:PORT/overlay.js" />}` y escribe `config.yaml`; `remove` ya sabe leer esa línea. El CLI valida la configuración con `readConfig`. No existe `check`. Los changes 3 y 4 dejaron pruebas manuales pendientes y el roadmap pide una tanda de Playwright al cerrar el MVP.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** otros frameworks, rutas de build personalizadas y arreglar lo que `check` encuentre.

## Decisions

```
pickprompt check --> instalación (package.json, layout, config, .gitignore)
                 --> build de producción (.next con BUILD_ID, dist, build, out, --build) --> busca localhost:PUERTO/overlay.js
                 --> una línea por comprobación; código 1 si alguna falla
```

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| Las comprobaciones son funciones pequeñas que devuelven `{ ok, message }` y `check` solo las junta | Cada una se prueba sola y el resultado se imprime igual | Un bloque largo con `console.log` |
| La línea del layout se reconoce con la misma forma que genera `init` (condición y puerto) | F2.12: la línea es fija; si cambia, `check` lo dice | Solo comprobar que el archivo menciona `overlay.js` |
| El build se busca por la referencia `localhost:<puerto>/overlay.js`, no por el código del overlay | Es lo único que la app podría incluir; el overlay se descarga del servidor | Buscar el cargador minificado |
| `.next` solo cuenta con `BUILD_ID` | `next dev` también crea `.next` y ahí el script es lo esperado | Revisar siempre `.next` y dar falsos fallos |
| Se recorre el build sin seguir `node_modules` ni `cache` y se salta lo mayor de 5 MB | Un build real tiene miles de archivos y el script, si está, cabe en un chunk normal | Leer todo |
| La lectura de archivos es el propósito único de `scanBuild` y recibe la carpeta | Cumple la regla de utilidades como caja negra | Que lea `cwd` por su cuenta |
| Sin carpeta de build la comprobación pasa y lo dice | No tener build no es un fallo de pickprompt | Fallar |
| `ACCEPTANCE.md` liga cada pregunta de F2.17 a una prueba concreta | Una lista de preguntas sin comprobación no sirve de aceptación | Solo copiar las preguntas |
| Las pruebas de navegador nuevas usan el agente simulado que ya existe | Cubren la interfaz sin depender de una sesión real de Claude | Pruebas con Claude real: lentas y no repetibles |
| Lo que exige Claude real (hooks, subagente, historial desde la skill) queda en una lista manual | Playwright no puede lanzar una sesión de Claude Code | Fingirlo con mocks |

## Risks / Trade-offs

- [Un build ofuscado podría ocultar la URL] → la referencia al overlay es texto literal en el chunk; si un bundler la parte, `check` no la ve. Se documenta como límite.
- [Falso negativo si el build está en una carpeta rara] → `--build <carpeta>` lo cubre.
- [Las pruebas de navegador alargan la suite] → se agrupan en un archivo y comparten arranque.

## Migration Plan

Reinstalar el paquete. `check` es de solo lectura.
