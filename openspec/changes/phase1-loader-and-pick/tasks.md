# Tasks

## 1. Cargador

- [ ] 1.1 Actualizar `docs/FEATURES.md` (F1.6 con un oyente de teclado; F2.8 y F2.9 adelantadas) y `docs/ROADMAP.md`; verificar que coinciden con el proposal
- [ ] 1.2 Crear el cargador y compilar `overlay.js` y `app.js`; verificar menos de 1 KB gzip, que no se pide `app.js` en reposo y CSP estricta
- [ ] 1.3 Servir los dos archivos con el atajo en el cargador y leer `shortcuts.yaml`; verificar valores por defecto, propios e inválidos

## 2. Barra

- [ ] 2.1 Crear la barra con estado, cola, tema y minimizar; verificar en navegador y que sustituye al panel de la esquina
- [ ] 2.2 Arrastre, límites de la ventana y posición recordada para barra y botón; verificar al recargar y al redimensionar

## 3. Pick

- [ ] 3.1 Resaltado al apuntar con etiqueta; verificar un solo cuadro por movimiento, sin oyentes con Pick apagado y sin cambios en la app
- [ ] 3.2 Caja junto al elemento; verificar en los bordes, `Esc` y el foco
- [ ] 3.3 Brillo de carga, actividad, resultado, interrumpido y cola junto al elemento y la barra; verificar al desplazar la página

## 4. Comprobación

- [ ] 4.1 Prueba de que no hay peticiones externas ni mensajes en consola
- [ ] 4.2 Tipos, lint, formato, pruebas unitarias y de navegador, apps reales con React 18 y 19 (criterio de salida), pesos de los dos archivos y el CLI compilado
- [ ] 4.3 Verificar en la app de pruebas el botón, `Alt + P`, la barra y un pedido completo
