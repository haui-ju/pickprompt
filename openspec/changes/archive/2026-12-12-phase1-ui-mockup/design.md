# Design

## Context

El overlay se pinta en Shadow DOM sobre la app del cliente, se descarga en su navegador y hoy pesa 8,5 KB gzip. La maqueta debe poder convertirse después en eso.

## Goals / Non-Goals

**Goals:**
- Que el usuario apruebe el aspecto antes de construirlo.

**Non-Goals:**
- Lógica, accesibilidad completa o código reutilizable: son del 2b y del change 6.

## Decisions

**D1. Un solo HTML autocontenido.**
Sin compilación, fuentes ni recursos externos, para abrirlo con doble clic y respetar "cero llamadas externas". Alternativa: maquetar en Preact, descartada porque frena las iteraciones.

**D2. La maqueta simula una app debajo.**
El overlay se juzga sobre contenido real (tarjetas, botones, un formulario), en fondo claro y oscuro.

**D3. Solo lo que después se pueda construir barato.**
CSS propio con variables para color, espacio y radio, que en el 2b pasan a `DESIGN.md`. Sin librerías de componentes ni iconos externos.

**D4. Controles para recorrer estados.**
Una barra fuera de la app simulada cambia de estado, de dirección visual y de tema.

**D5. Dirección elegida por el usuario, sin comparar tres.**
Barra central movible y popups flotantes como Impeccable, suavidad de Agentation, resaltado con componente y archivo como React Grab y pines numerados. Paleta negro y blanco tipo Vercel; el degradado solo marca lo primario y es el mismo en los dos temas: azul, violeta, fucsia y rosa. Las referencias son ideas de aspecto, no código: Agentation tiene licencia que impide copiarlo, y React Grab no se añade como dependencia. Los pines son elementos posicionados, sin librería.

## Risks / Trade-offs

- [La maqueta promete cosas que aún no existen] → Las vistas futuras llevan la marca "más adelante".
- [Iterar sin fin] → El change termina cuando el usuario dice que la aprueba.
