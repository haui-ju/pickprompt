# Design

- **Resultado común:** `Found { element, selection, range?, box? }` lo devuelven la lectura de texto y la de área; `pickStore.select` lo consume igual.
- **Bundle `selection`:** pasa de ser una función a un objeto `{ readText, startArea }`. `startArea` registra `pointerdown/move/up` y `Escape`, bloquea los eventos de pulsación de la página con `blockPressEvents` (el mismo patrón que `startPick`) y traga el clic posterior con `swallowNextClick`, compartido con `startPick`.
- **Elementos cruzados:** todos los elementos del cuerpo (fuera del panel) cuyo rectángulo se superpone con el área, menos los ancestros que la contienen entera; en orden de documento, máximo 10, con `buildSelector`. El contenedor es el ancestro más cercano que contiene todo el rectángulo.
- **Marca:** estado `insert` de `Highlight` (punteado) con la etiqueta de medidas; se guarda la posición de scroll al dibujar para que acompañe a la página.
- **Presupuesto:** la lógica pesada va al bundle; en `app.js` quedan el botón, la acción del store, la marca y la etiqueta.
