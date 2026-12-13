# Tasks

## 1. Servidor

- [x] 1.1 `common`: `rerunOf` en el evento y código `not_rerunnable`
- [x] 1.2 `server`: consulta paginada con filtros (tipo incluyendo picks, fallidos, texto) y lectura de una entrada; `GET /history` y `GET /history/:id`; verificar paginación, filtros y 404
- [x] 1.3 `server`: `POST /history/:id/rerun` y `/history.js`; verificar evento con `rerunOf`, adjuntos conservados, 409 si no falló y sin agente

## 2. Panel

- [x] 2.1 Cargador genérico de bundles, `Connection.authorized` público y botón Historial en la barra; verificar que no se pide `history.js` hasta pulsarlo
- [x] 2.2 Bundle del diálogo: lista, cargar más, filtros, abrir entrada y reejecutar; verificar con pruebas de componente
- [x] 2.3 Pesos: el panel no debe pasar de su tope; anotar el tamaño de `history.js`

## 3. Claude y cierre

- [x] 3.1 `live.md` (`rerunOf`); prueba de navegador (fallido, filtro, abrir, reejecutar); `docs/` y ACCEPTANCE
- [x] 3.2 Tipos, lint, formato, pruebas, pesos y CLI compilado
