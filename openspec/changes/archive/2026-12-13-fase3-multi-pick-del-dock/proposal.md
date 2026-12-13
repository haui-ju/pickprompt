# Proposal

## Why

El multi-pick de la fase 3 se construyó con un botón "Añadir otro" dentro de la caja de petición. La maqueta aprobada (`docs/design/mockup.html`) define otra cosa: un botón de multi-pick en la barra, junto a Pick, que deja el modo pick activo y marca cada elemento con un pin numerado. La maqueta manda, así que se rehace la interacción tal como ella la define. Implementa F3.1 (MVP 3, change 5).

## What Changes

- **Botón multi-pick (la mira)** en la barra, junto a Pick. Al pulsarlo el modo pick queda activo: cada clic en la página deja un **pin numerado** en la esquina superior derecha del elemento, vacío (borde punteado) hasta que tiene texto. Volver a pulsarlo o Escape sale del modo y vacía los picks.
- **Botón de ojo** en la barra, solo en modo multi: muestra u oculta los pines.
- **Pasar el cursor por un pin** abre la caja de petición de ese pick (con el número y la etiqueta del elemento, su tipo y un botón de guardar ✓ en lugar de enviar). La caja se cierra al salir salvo que el campo tenga el foco con texto.
- **Bandeja** sobre la barra con "N picks ▴/▾", "Vaciar" y "Enviar todo".
- **Lista de picks** (panel abajo a la derecha, al abrir "N picks"): una fila por pick con su número, un campo de texto, su origen, su tipo (desplegable) y un botón para quitarlo.
- Se quitan el botón "Añadir otro" de la caja y las acciones "Subir/Quitar" de la ficha anterior, que la maqueta no tiene.
- **Presupuesto del panel:** sube de 25 KB a 27 KB gzip (decidido con el usuario) para alojar esta interacción.

Fuera de alcance: cambiar el envío único, los resultados por pick, los adjuntos o el historial.

## Capabilities

### Modified Capabilities
- `multi-pick`: borrador de picks con pines, bandeja y lista, en lugar de "Añadir otro".
- `overlay-roundtrip`: presupuesto de peso del panel.

## Impact

- `ui` (barra, pines, bandeja, lista, caja de petición, almacenes), `docs/` (DESIGN, SOLUTIONS, ROADMAP, ACCEPTANCE, FEATURES), specs. Sin cambios en `server`, `common` ni `skills`. Sin dependencias nuevas.
