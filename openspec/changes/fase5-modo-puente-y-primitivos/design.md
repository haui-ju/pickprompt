## Context

`poll` y `reply` ya sirven a cualquier proceso, pero piden un agente que vigile una salida continua. El servidor da por perdido al oyente a los 15 s de desconectarse e interrumpe su pedido.

## Goals / Non-Goals

**Goals:** usar un agente de línea de órdenes cualquiera; exportar las piezas ya estables.

**Non-Goals:** cambiar el protocolo o el servidor, cambiar los textos «Claude» del panel, integraciones propias de cada agente.

## Decisions

**Un puente, no un `poll --once`.** Terminar tras cada evento dejaría al servidor sin oyente mientras el agente trabaja y el pedido se interrumpiría. `bridge` mantiene `poll` abierto y llama al comando.

**Sin intérprete de órdenes.** El comando se lanza con sus argumentos y el pedido va por la entrada estándar: el texto que llega del navegador nunca forma parte de una línea de órdenes.

**Sin límite de tiempo**, como el resto de pedidos.

**Librería.** La parte del navegador sale de `lib/element-source` y `lib/pick` en un bundle ESM aparte; la de Node reutiliza `ElementSourceService`. Los tipos se declaran a mano en `cli/types/`.

## Risks / Trade-offs

- [El agente recibe texto escrito en el navegador y puede editar código] → igual que con Claude; el servidor sigue exigiendo origen y token.
- [El panel dice «Claude» aunque responda otro] → se deja: cambiar textos es cambiar la maqueta.
