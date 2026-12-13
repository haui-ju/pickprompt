# Tasks

## 1. Guardar

- [x] 1.1 Crear el módulo de historial que guarda cada pedido en su carpeta con `entry.json` y `entry.md`, desde el envío hasta la respuesta, con pasos, bloques y archivos cambiados; verificar entrada nueva, respuesta, error, ruta sin parámetros y datos que no se guardan
- [x] 1.2 Añadir `retryOf` al evento y al reintento de la interfaz, y unir repreguntas y contestaciones en la misma entrada; verificar repregunta, contestación a una pregunta, reintento y `replyTo` desconocido

## 2. Arranque y retención

- [x] 2.1 Marcar como `interrupted` las entradas a medias al arrancar; verificar tras reiniciar el servidor
- [x] 2.2 Añadir `history.retentionDays` a la configuración y borrar lo antiguo al arrancar y una vez al día; verificar sin valor, con valor y que el temporizador no retiene el proceso

## 3. Consultar y limpiar

- [x] 3.1 Crear `pickprompt history` con filtros de estado, texto y fecha; verificar sin carpeta, sin filtros, fallidos, texto y límite
- [x] 3.2 Crear `pickprompt history clear` con `--older-than`, `--all` y `--dry-run`; verificar contar, borrar por antigüedad, borrar todo y sin criterio

## 4. Skill y comprobación

- [ ] 4.1 Crear `references/history.md`, añadir el subcomando y el permiso en `SKILL.md` y en `init`; verificar en la app de pruebas una búsqueda y un borrado con confirmación
- [x] 4.2 Actualizar `docs/`; tipos, lint, formato, pruebas unitarias y de navegador, pesos y el CLI compilado
