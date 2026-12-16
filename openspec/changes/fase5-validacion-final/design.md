## Context

Al preparar las pruebas aparecieron dos fallos: `marksOf` no devolvía marcas sin bloque `picks`, y `runSending` mostraba la tarjeta sin objetivo.

## Decisions

**Marcas con el estado general.** Es lo que ya dice la skill: sin el bloque, vale el estado que se envíe.

**El objetivo se fija al empezar a enviar**, salvo que haya un pedido en curso, para no mover su tarjeta.

**Guion en `docs/VALIDATION.md`**, una tabla por bloque con qué hacer y qué debe verse.
