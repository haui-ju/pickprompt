# Design

## Context

El evento no distingue pedidos de preguntas; `reply` admite `done`, `answer` y `error` con texto libre; el panel pinta ese texto tal cual. `live.md` prohíbe editar. Existen `SegmentedControl`, `Card`, `Table`, `CodeBlock`, `Collapsible` y `useDismiss`. El panel pesa 13,3 KB gzip; con esos componentes, 14,2.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** un Markdown completo.

## Decisions

### El servidor convierte la respuesta en bloques

Claude escribe Markdown; el servidor lo analiza y el panel solo pinta bloques ya tipados.

| Se escribe | Bloque |
| --- | --- |
| `> texto` al principio | `conclusion` |
| `## Título` | `section` |
| Tabla | `table` |
| Bloque de código con lenguaje | `code` |
| Bloque de código `endpoint GET /ruta` | `endpoint` |
| Lista bajo `## Archivos`: `- ruta:línea — qué hace` | `files` |
| `> [!aviso] texto` | `warning` |
| Lista | `list` |
| Cualquier otra cosa | `text` |

Dentro del texto solo se reconocen negrita y código. Los límites (6 filas, 10 líneas, 4 archivos) se aplican al analizar, que devuelve cuántos quedan fuera.

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| `marked` en el servidor | Analizador probado, sin dependencias; su peso no afecta al panel | Analizador propio; o `marked`/`streamdown` en el panel, que pesan demasiado |
| `launch-editor` | Detecta el editor abierto y la línea; lo usa Vite; `LAUNCH_EDITOR` lo fuerza | Ejecutar `code -g` a mano: un solo editor y riesgo al escapar rutas |
| Modo como campo `mode` del evento | Un dato, sin plantillas todavía | Meterlo en el texto del prompt |
| Repregunta como evento nuevo con `replyTo` | La sesión de Claude ya recuerda la conversación | Reenviar el hilo completo |
| Ventana propia en `app/AnswerPanel/`, una carpeta por bloque | Es una pantalla, no una pieza genérica | Meterla en el panel de la esquina |
| Estado en un store (`zustand/vanilla`) y una carpeta por pieza de pantalla | `App` acumulaba estado y lógica y pasaba nueve propiedades a la ventana | Mantener el estado en `App`, o `zustand` para React, que exige `preact/compat` |
| Límite de 20 KB | Herramienta local: el coste de 5 KB no se nota | Cargar la ventana aparte: comparte Preact y complica la carga |

### Dónde va cada cosa

```
common/src/answer/        AnswerBlock (tipos)
server/src/answer/        parseAnswer
server/src/editor/        editor.controller, editor.service   (POST /open)
ui/src/app/AnswerPanel/   ventana y blocks/
```

## Risks / Trade-offs

- [Claude edita algo que no se pedía] → la skill limita el cambio al elemento y su archivo, y el usuario revisa con git; no hay deshacer.
- [En modo Normal el editor pide aprobación fuera del modo automático] → se documenta; el aviso en el panel es F2.32.
- [R5] La skill no preautoriza `Edit`: sigue limitada a sus comandos.
- [Claude no sigue el formato] → lo no reconocido se ve como texto.
- [El servidor abre rutas que llegan del navegador] → existentes, dentro de la raíz, con token, y sin pasar por una shell.
- [`launch-editor` no encuentra el editor] → el panel lo dice y muestra la ruta.

## Migration Plan

Actualizar el lockfile y las dependencias de la raíz; reinstalar la app de pruebas y la skill.
