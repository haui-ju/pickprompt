# Tasks

## 1. Servidor

- [x] 1.1 Actualizar `docs/FEATURES.md` (dejar de esperar en F1.30) y `docs/ROADMAP.md`; verificar que coinciden con el proposal
- [x] 1.2 Entregar de uno en uno, difundir la cola y añadir `DELETE /events/:id`; verificar orden, quitar y respuesta que da paso al siguiente
- [x] 1.3 Quitar la caducidad y añadir `interrupted`, el margen de 15 s, dejar de esperar y la respuesta tardía; verificar con reloj simulado
- [x] 1.4 Añadir `deliverQueued` y el rechazo sin oyente; verificar ambos valores y `stats`

## 2. CLI y skill

- [x] 2.1 `poll` termina con `server_unavailable` tras 30 s sin reconectar; verificar con servidor apagado y reiniciado
- [ ] 2.2 Actualizar `references/live.md`; verificar en la app de pruebas que Claude recibe los pedidos de uno en uno y re-arma la escucha

## 3. Panel

- [x] 3.1 Distinguir servidor apagado de sin agente; verificar en navegador apagando y levantando el servidor
- [x] 3.2 Mostrar la cola con quitar y dejar de esperar; verificar en navegador
- [x] 3.3 Mostrar el interrumpido con reintentar y conservar el texto si se rechaza; verificar en navegador
- [x] 3.4 Verificar en navegador que dos pestañas solo muestran lo suyo

## 4. Comprobación

- [x] 4.1 Tipos, lint, formato, pruebas unitarias y de navegador, `overlay.js` de 20 KB gzip como máximo y el CLI compilado
