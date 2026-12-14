# Design

- **Interruptores:** `PickOptions` es una pieza propia (`app/PickOptions/`) que usan la lista y la caja; sin duplicar.
- **Mover:** `DragGrip` (genérico, recibe `box` y `onMove`) y `drag/startPanelDrag.ts` (limita a la ventana). La posición se guarda en el estado del componente; en la caja se reinicia al abrir otro pick. No se persiste: el de la barra sí se persiste, estos paneles son efímeros.
- **Mensaje:** `pickStore.cancel`, el envío y `startSession` ponen `message: ''`.
- **Tipo único desde la caja:** `saveEditing` aplica `chooseCommonType` con el tipo del pick guardado.
