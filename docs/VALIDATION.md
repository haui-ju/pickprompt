# Guion de pruebas manuales

Cierra las fases 2 y 3 y valida los changes de la fase 5. Marca cada fila; si algo falla, anota qué viste.

## Preparación

En `project/`: `pnpm build`. En una app tuya (ideal: una Next o Vite de verdad, con git limpio):

```bash
pnpm add -D link:/home/fer/Docs/@fer/pickprompt
npx --no-install pickprompt detect
npx --no-install pickprompt init
mkdir -p .claude/skills && cp -r /home/fer/Docs/@fer/pickprompt/project/skills/pickprompt .claude/skills/
```

Abre una sesión nueva de Claude Code en esa app, ejecuta `/pickprompt live` y levanta la app.

## 1. Flujo básico (fase 2)

| ✔ | Haz | Debe pasar |
| --- | --- | --- |
| ☐ | Pick sobre un botón y pide un cambio de texto | Claude edita el archivo correcto, la página se recarga y el elemento queda en verde |
| ☐ | Mira la tarjeta mientras trabaja | Muestra qué lee y edita y el tiempo transcurrido, junto al elemento |
| ☐ | Pide algo que requiera tu permiso en la terminal | La tarjeta avisa de que Claude espera tu aprobación |
| ☐ | Añade `model: haiku` a `.pickprompt/templates/standard.md` y envía un pedido | Claude lo delega a un subagente con ese modelo |
| ☐ | Usa el tipo Preguntar | Se abre la respuesta con «Seguir preguntando» y los archivos se abren en tu editor |
| ☐ | `/pickprompt history` | Aparecen tus pedidos con su estado |
| ☐ | Construye la app y ejecuta `npx --no-install pickprompt check` | Todo en verde; el build no carga el overlay |

## 2. Multi-pick, adjuntos y popups (fase 3)

| ✔ | Haz | Debe pasar |
| --- | --- | --- |
| ☐ | Multi-pick de 3 elementos con un mensaje y envía | La tarjeta sale junto al primero; al terminar, los 3 marcados con su número y se abre «Respuesta» |
| ☐ | Sigue preguntando en esa ventana | Claude recuerda la tanda entera |
| ☐ | Un mensaje por elemento y «Enviar en cola» | Se atienden de uno en uno; el resultado sale en la tarjeta, sin ventana |
| ☐ | Adjunta un archivo y captura un elemento | Claude los lee antes de responder |
| ☐ | Abre el historial desde la barra y reejecuta un fallido | Se vuelve a enviar y queda en el historial |
| ☐ | Arrastra por el asa la caja de envío, la lista, la respuesta y la tarjeta | Se mueven sin salirse de la ventana |

## 3. Frameworks y gestores

| ✔ | Haz | Debe pasar |
| --- | --- | --- |
| ☐ | `detect` en un monorepo tuyo | Lista las apps con su framework y archivo |
| ☐ | `init` y `remove` en la app | `git diff` queda vacío tras `remove`, salvo `.pickprompt/` |
| ☐ | Si usas npm, yarn o bun: instala y ejecuta `/pickprompt live` | Funciona igual |
| ☐ | Si tienes apps de Gatsby, Create React App, Vue CLI, Qwik, SolidStart o Laravel | `init` carga el overlay en desarrollo y el build no lo lleva |

## 4. Archivo y línea

| ✔ | Haz | Debe pasar |
| --- | --- | --- |
| ☐ | Pick en una app Vue, Svelte o Angular tuya | La caja muestra el archivo correcto |
| ☐ | Añade `pickprompt/vite` a `vite.config` y haz Pick | Muestra la línea exacta del elemento |

## 5. Otros agentes

| ✔ | Haz | Debe pasar |
| --- | --- | --- |
| ☐ | Cierra `/pickprompt live` y ejecuta `npx --no-install pickprompt bridge -- claude -p --permission-mode acceptEdits` | El pedido se atiende y la respuesta se ve en la página |
| ☐ | Si usas Codex u otro: `bridge -- codex exec -` | Igual |

## 6. CI

| ✔ | Haz | Debe pasar |
| --- | --- | --- |
| ☐ | Sube los cambios | El flujo «CI» de GitHub Actions termina en verde |

## Al terminar

`npx --no-install pickprompt remove`, `pnpm remove pickprompt` y borra `.claude/skills/pickprompt` si no lo vas a seguir usando.
