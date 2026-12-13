# Design

## Context

`main.ts` compila todo en `overlay.js`, que monta un panel fijo en una esquina. Existen `Highlight`, `placeNear`, `useDismiss`, las piezas de `app/` y los stores. La maqueta (`docs/design/mockup.html`) define la barra, el botón de reposo y las cajas junto al elemento.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** multi-pick, historial, diálogo de atajos.

## Decisions

```
overlay.js (cargador, sin Preact)          app.js (panel)
  boton de reposo + Alt+P   --activar-->     barra, resaltado, cajas, ventana
  arrastre y posicion
```

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| Dos archivos: el cargador conserva el nombre `overlay.js` | La línea de la app es fija | Cambiar la línea en cada proyecto |
| Cargador en TypeScript sin librerías | 1,6 KB como máximo, con el logo original | Preact: ya pesa 5,8 KB |
| El panel se carga con una etiqueta `script` | Funciona con CSP estricta | `import()`: exige módulos y CORS |
| El servidor escribe el atajo ya traducido al principio del cargador | El cargador no tiene token, y así no interpreta texto | Pedirlo con una ruta pública aparte |
| Un solo oyente de teclado en reposo | `Alt + P` tiene que encender Pick sin abrir nada antes | Atajo solo con la barra abierta |
| Posición en `localStorage` y "barra abierta" en `sessionStorage` | Son preferencias de este navegador, no del equipo | `config.yaml`: se compartiría por git |
| El resaltado usa `pointermove` y un solo `requestAnimationFrame`, solo con Pick activo | F1.6 | Capa a pantalla completa: rompe los efectos de la app |
| La etiqueta al apuntar usa el componente que ya da React, sin pedir nada | No hace una petición por elemento | Pedir archivo y línea al apuntar |
| Sin cambiar el cursor de la página | No se tocan los estilos de la app | Inyectar un estilo en el documento |
| Las cajas junto al elemento reutilizan `placeNear` | Ya no se salen de la pantalla | Librería de posicionamiento |

## Risks / Trade-offs

- [El logo no cabe en 1 KB] → el usuario pidió el logo sin cambios: pesa 1,5 KB y el límite sube a 1,6 KB.
- [El panel crece] → se quita el panel de la esquina; medir en cada grupo y mantenerlo lo más bajo posible.
- [`Alt + P` choca con un atajo de la app] → se puede cambiar en `shortcuts.yaml`.
- [Un desplegable de la app se cierra al apuntar] → el resaltado no captura el puntero.
- [El elemento elegido desaparece al recargar en caliente] → las cajas se cierran y el resultado queda en la barra.

## Migration Plan

Reinstalar paquete y skill; las instalaciones anteriores no cambian ningún archivo.
