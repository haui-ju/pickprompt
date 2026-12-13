# Design

## Context

El evento lleva `mode: change | ask` (pasa a llamarse `template`, porque `type` ya identifica la línea de `poll`); las reglas de cada modo están en `references/live.md`; el panel usa `SegmentedControl`. `parseAnswer` ya convierte Markdown en bloques, pero solo para respuestas a preguntas. `yaml` ya es dependencia. La maqueta define la caja y la rejilla de tipos.

## Goals / Non-Goals

**Goals:** ver proposal.md. **Non-Goals:** posiciones, preguntas, historial y modelo.

## Decisions

```
.pickprompt/templates/*.md --> server/src/templates --> GET /templates --> rejilla
                                        |
                  al entregar el pedido |--> common + tipo --> linea de poll
```

| Decisión | Motivo | Alternativa descartada |
| --- | --- | --- |
| El texto por defecto vive en el servidor y `init` lo copia | Una sola fuente; las instalaciones anteriores funcionan sin archivos | Archivos sueltos en la skill |
| Se leen en cada petición | Añadir un archivo se nota sin reiniciar | Cargarlas al arrancar |
| El servidor añade las reglas al entregar, no al crear | Valen las del momento en que Claude las lee | Guardarlas en el evento al crearlo |
| `GET /templates` al conectar y al abrir la rejilla | Siempre al día sin sondeos | Meterlas en `/handshake`: solo se refrescan al recargar |
| La ventana de respuesta se abre según el estado `answer`, no según el tipo | Sirve para cualquier tipo propio | Un campo "es pregunta" en la plantilla: no está en F2.22 |
| Los bloques se analizan también en `done` | F2.22 pide resultado con archivos | Solo texto |
| `ASK_TEMPLATE` sigue siendo especial: un error o un pedido interrumpido de ese tipo se ve en la ventana | Conserva lo que ya hacía Preguntar | Que todo error vaya solo a la tarjeta |
| Rejilla de dos columnas con "Tu tipo" como recordatorio de la carpeta | Es la maqueta aprobada | Botones en fila o desplegable |
| Los diez iconos se copian de la maqueta | F2.22 los fija | Iconos libres |

## Risks / Trade-offs

- [El peso del panel sube] → medir en este change y revisar la compresión al cerrar el MVP 2.
- [Las reglas en cada pedido gastan tokens] → los textos por defecto serán cortos.
- [Una plantilla puede pedir cosas que la skill prohíbe] → la skill mantiene sus límites: sin git, solo `reply`.
- [`ask.md` editado puede dejar de prohibir cambios] → es decisión del usuario; el texto por defecto lo prohíbe.

## Migration Plan

Reinstalar paquete y skill; `init` de actualización crea las plantillas.
