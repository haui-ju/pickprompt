# Design

## Context

El puerto sale de `config.json`; `isLocalOrigin` es una expresión fija usada por CORS, `/handshake` y la lectura de source maps; `init` inserta una línea constante e ignora `.pickprompt/`; el tema sigue al sistema y `data-theme` en el anfitrión ya lo fuerza.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** otros frameworks y gestores.

## Decisions

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| `yaml` en el servidor y el CLI | Conserva comentarios al escribir el tema; sin dependencias | `js-yaml`: los pierde. Seguir con JSON: peor para editar a mano (F1.15) |
| Un único `readConfig` con Zod y valores por defecto | Una sola fuente para puerto, orígenes y tema | Leer cada valor por separado |
| `origins` como patrones `esquema://host:puerto`, con `*` solo en el puerto o como valor completo | Fácil de explicar y sin sorpresas | Comodines en el host o expresiones regulares |
| El 403 de `/handshake` lleva CORS para ese origen | Es la única forma de que el panel lea el motivo; no incluye el token | Solo avisar en el registro de `serve`: el usuario no lo mira |
| La lectura de source maps sigue limitada a lo local y a los orígenes escritos, nunca por `*` | `*` no debe convertir al servidor en un lector de direcciones | Usar la misma regla que CORS |
| El tema viaja en `/handshake` y se guarda con `PUT /theme` | El panel lo tiene antes de pintar | Guardarlo en el navegador: no se comparte |
| La skill pregunta; el CLI recibe opciones (`--port`, `--origin`, `--env`) | El CLI sigue siendo probable y usable sin Claude | Formulario dentro del CLI |
| `remove` quita solo la línea exacta que generó | No adivina sobre código del usuario | Borrar cualquier línea con `overlay.js` |

El botón de tema va en el panel actual; pasa a la barra en el change 6.

## Risks / Trade-offs

- [`*` permite que cualquier web pida cambios de código] → no es el valor por defecto, la opción lo advierte y `serve` lo avisa al arrancar.
- [La condición de desarrollo propia puede ser verdadera en producción] → `init` recomienda la del framework y muestra la línea resultante.
- [El puerto queda escrito en el layout y en `config.yaml`] → si no coinciden, `serve` lo avisa.
- [`hooks.log` no estaba en F1.15] → se ignora también y se actualiza la característica.

## Migration Plan

Las instalaciones anteriores siguen funcionando: `config.json` se respeta y `init` corrige `.gitignore`. Actualizar lockfile y dependencias de la raíz; reinstalar paquete y skill.
