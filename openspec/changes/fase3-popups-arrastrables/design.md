## Context

`lib/drag` tiene dos funciones casi iguales: `startPanelDrag` (ancla arriba a la izquierda, popups) y `startDrag` (ancla centro y abajo y guarda la posición en `localStorage`; barra y botón del cargador). `DragGrip` llama a la primera, y `Composer`, `PickList` y `AnswerPanel` guardan cada uno la posición y mezclan el estilo. `ElementCard` no tiene asa.

## Goals / Non-Goals

**Goals:** una sola pieza para que cualquier popup se arrastre; la tarjeta de avance movible; el resto se comporta igual que hoy.

**Non-Goals:** arrastrar toasts, recordar la posición de los popups entre recargas, cambiar cómo se mueven la barra o el botón minimizado.

## Decisions

**Hook y componente.** `useDrag(box, resetKey)` devuelve `{ position, handle }`; `handle` lleva el `onPointerDown` del elemento que se agarra y `box` es el que se mueve. `DraggablePopup` usa el hook, pinta `DragGrip` y aplica la posición sobre el estilo de anclaje. `DragGrip` deja de conocer la librería: recibe `handle`. Se descarta solo un hook (cada pantalla seguiría poniendo el asa y mezclando estilos) y solo un componente (la lógica quedaría atada a un aspecto).

**API del componente.** `open`, `resetKey`, `style` (anclaje), `maxHeight` (CSS), `boxRef` opcional (`Composer` y `AnswerPanel` ya tienen la referencia de `useDismiss`), `header` opcional y el resto de atributos del `div`. `header` existe porque en la lista de picks el asa va dentro de la cabecera, y la maqueta se respeta.

**Cerrado sin desmontar.** Con `open={false}` el componente no pinta nada pero conserva la posición: lo usan la lista de picks, que hoy la recuerda al cerrarla y abrirla, y la tarjeta, que se oculta mientras hay una respuesta abierta. El envío y la respuesta se desmontan al cerrarse, como hoy vuelven a su sitio al reabrirse. Con el popup abierto, el reinicio es por `resetKey`: en el envío, el elemento elegido; en la respuesta, el elemento del hilo; en la tarjeta, su elemento.

**Alto al mover.** Como hoy en la respuesta, al moverlo el alto se limita a `min(maxHeight, 100vh - top - 8px)`, para que un popup que crece (la tarjeta mientras avanza) no salga por abajo.

**Sin núcleo compartido.** Se probó una función común que sigue al puntero para `startPanelDrag` y `startDrag`, pero el cargador pasaba de 1946 a 1970 bytes, así que `startDrag` queda como estaba. La barra sigue llamando a `startDrag`: con el hook se volvería a pintar en cada movimiento y habría que meterle el anclaje y el guardado. El botón del cargador no puede usar el hook (no hay Preact).

**Sin librería externa.** Son unas decenas de líneas ya escritas; una librería de arrastre pesa más que el margen del panel.

## Risks / Trade-offs

- [El panel supera 31936] → se mide al terminar y se pregunta antes de subir el límite, con la cifra.
- [`lib/drag` exporta un hook y el cargador importa la librería] → comprobar con la prueba de peso que `preact/hooks` no entra en `overlay.js`.
- [El botón «Descartar» se solapa con el asa] → el botón queda por encima; se comprueba en el navegador en claro y oscuro.
- [En una cola la tarjeta vuelve a su sitio con cada pick] → es la regla de «cambia lo que acompaña»; si estorba, se cambia el `resetKey` de la tarjeta.
