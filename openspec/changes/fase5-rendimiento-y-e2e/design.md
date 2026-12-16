## Context

Las pruebas de peso estaban solo en `examples/more/basic`, que `.gitignore` excluye. En `examples/app` fallaban dos e2e: uno por un píxel de redondeo y otro porque esperaba la tarjeta arriba a la izquierda, cuando desde `panel-validation` sale junto al elemento. El error suelto de las unitarias venía de un temporizador que sobrevivía a la ventana de prueba.

## Decisions

**Presupuesto en `examples/app`.** Los límites se comprueban sobre `ui/dist`, que es lo que sirve el servidor.

**Mediana de fotogramas, no el peor.** Un runner de CI tiene picos ajenos; la mediana a 17,5 ms detecta que el resaltado bloquea sin fallar por ruido.

**`view.setTimeout`.** El temporizador pertenece a la ventana que escucha y muere con ella.

**CI con Node 24 y pnpm 10**, los de desarrollo. `examples/more` no está en el repositorio y queda fuera.

## Risks / Trade-offs

- [El CI no se puede ejecutar aquí] → se reproducen sus pasos sobre una copia sin lo que ignora git; la primera ejecución real es al subir los cambios.
- [Tareas largas del servidor de desarrollo de Next] → la medida empieza con la red en reposo.
