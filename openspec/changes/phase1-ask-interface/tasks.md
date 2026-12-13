# Tasks

## 1. Modo

- [x] 1.1 Actualizar `docs/FEATURES.md` (F2.2 adelantada; bloque de pregunta queda en F2.31), `docs/ROADMAP.md` y el límite de peso en `docs/`; verificar que no quede "15 KB"
- [x] 1.2 Añadir `mode` y `replyTo` al evento y que `poll` los imprima; verificar con pruebas de esquema, cola y `poll`
- [x] 1.3 Añadir el selector Normal / Preguntar al panel; verificar lo que se envía y el valor por defecto
- [ ] 1.4 Reescribir `references/live.md` (editar en Normal, no tocar nada en Preguntar, formato de respuesta) y el `SKILL.md`; verificar en la app de pruebas que Normal edita y Preguntar no cambia ningún archivo

## 2. Respuesta con formato

- [x] 2.1 Crear los tipos `AnswerBlock` y `parseAnswer` con `marked`; verificar cada bloque, los límites, el HTML y el Markdown mal escrito
- [x] 2.2 Guardar los bloques en el evento y enviarlos al panel, también al reconectar; verificar con pruebas del servidor y del panel
- [x] 2.3 Crear `AnswerPanel` y sus bloques; verificar en navegador que abre dentro de la pantalla, se cierra y pinta todos los bloques
- [x] 2.4 Añadir la repregunta; verificar el hilo y que envía `replyTo`

## 3. Abrir en el editor

- [x] 3.1 Añadir `POST /open` con `launch-editor`; verificar token, ruta fuera del proyecto, archivo inexistente y línea, con el lanzador sustituido
- [x] 3.2 Conectar los archivos de la respuesta; verificar el clic y el aviso si falla

## 4. Comprobación

- [x] 4.1 Tipos, lint, formato, pruebas unitarias y de navegador (con CSP estricta), `overlay.js` de 20 KB gzip como máximo, y el CLI compilado
