# ui-components Specification

## Purpose

Piezas reutilizables con las que se montan las pantallas del overlay: cómo se ven según su tono y variante, cómo responden al teclado y al ratón, y qué nombre ofrecen a un lector de pantalla.

## Requirements

### Requirement: Tonos y variantes comunes
Los componentes con color MUST usar los mismos tonos (`neutral`, `brand`, `info`, `success`, `warning`, `error`) y variantes (`solid`, `soft`, `outline`, `soft-outline`, `ghost`), y MUST poder combinarlos libremente.

#### Scenario: Combinación de tono y variante
- **WHEN** un componente se usa con un tono y una variante
- **THEN** muestra el color del tono pintado según la variante

#### Scenario: Texto legible
- **WHEN** el texto usa el color de un tono sobre su fondo suave, o blanco sobre su color puro
- **THEN** el contraste es de al menos 4,5 en los temas claro y oscuro

### Requirement: Botones
Un botón MUST ejecutar su acción con ratón y teclado, MUST NOT anunciarse como interruptor salvo que tenga estado activo, y si solo contiene un icono MUST tener un nombre accesible.

#### Scenario: Botón de acción
- **WHEN** el botón no tiene estado activo
- **THEN** no se anuncia como interruptor

#### Scenario: Botón desactivado
- **WHEN** se pulsa un botón desactivado
- **THEN** no ocurre nada

### Requirement: Entradas de formulario
Los campos, casillas y selectores MUST poder usarse solo con teclado y MUST informar de su valor a un lector de pantalla.

#### Scenario: Selector de una opción
- **WHEN** el usuario pulsa las flechas en un selector de una opción
- **THEN** cambia la opción elegida y solo una queda marcada

#### Scenario: Selector de varias opciones
- **WHEN** el usuario marca dos opciones en el desplegable
- **THEN** ambas quedan elegidas y el desplegable sigue abierto

### Requirement: Cierre de cajas flotantes
Un desplegable o un diálogo abierto MUST cerrarse con `Esc` y al hacer clic fuera, y MUST devolver el foco a quien lo abrió. Cerrado, MUST NOT dejar oyentes activos.

#### Scenario: Clic fuera dentro del Shadow DOM
- **WHEN** el usuario hace clic fuera de la caja abierta
- **THEN** la caja se cierra

#### Scenario: Clic dentro
- **WHEN** el usuario hace clic dentro de la caja
- **THEN** la caja sigue abierta

### Requirement: Texto de ayuda
Un tooltip MUST aparecer al pasar el cursor y al enfocar con teclado el elemento que envuelve.

#### Scenario: Foco con teclado
- **WHEN** el elemento envuelto recibe el foco
- **THEN** el texto de ayuda es visible

### Requirement: Capa sobre un elemento
La capa de resaltado MUST dibujarse sobre el rectángulo indicado en sus estados (al pasar, cargando, hecho, error e insertar) y MUST NOT interceptar el ratón.

#### Scenario: Clic a través de la capa
- **WHEN** el usuario hace clic donde hay una capa
- **THEN** el clic llega al elemento de debajo

### Requirement: Copiar código
Un bloque de código MUST permitir copiar su contenido completo y MUST confirmar que se copió.

#### Scenario: Copiar
- **WHEN** el usuario pulsa copiar
- **THEN** el portapapeles contiene el código y el botón lo confirma

### Requirement: Movimiento reducido
Con `prefers-reduced-motion`, los componentes MUST NOT animar.

#### Scenario: Indicador de carga
- **WHEN** el sistema pide reducir el movimiento
- **THEN** el indicador y la capa de carga quedan quietos

### Requirement: Tooltip que sigue al cursor
Un tooltip MUST verse solo mientras el cursor está sobre su elemento o sobre el propio tooltip, o mientras el elemento tiene el foco de teclado, y MUST cerrarse al perder el cursor aunque el elemento conserve el foco por un clic.

#### Scenario: Clic y salir
- **WHEN** el usuario hace clic en un botón con tooltip y aparta el cursor
- **THEN** el tooltip desaparece

#### Scenario: Pasar al tooltip
- **WHEN** el cursor pasa del elemento al tooltip enriquecido
- **THEN** el tooltip sigue abierto hasta que el cursor sale de ambos

### Requirement: Estilos de los componentes
Un componente MUST mostrarse con sus estilos en cualquier parte del panel donde se use, también en los bundles que se cargan bajo demanda. Los estilos MUST adoptarse una sola vez por página, y las variables de color y la base MUST aplicarse antes que los de cualquier componente. Con esto el panel MUST NOT pesar más de 32064 bytes gzip (nivel 9) ni el cargador más de 1946.

#### Scenario: Componente en un bundle bajo demanda
- **WHEN** se abre el diálogo de historial, que carga su bundle
- **THEN** el diálogo se ve con los estilos de su componente y sus botones con los del panel

#### Scenario: Segunda apertura
- **WHEN** el usuario abre un aviso, lo deja cerrarse y lo abre otra vez
- **THEN** la segunda vez se ve igual que la primera

#### Scenario: Sin reglas duplicadas
- **WHEN** un bundle bajo demanda usa un componente cuyos estilos ya adoptó el panel
- **THEN** sus estilos no se adoptan de nuevo

#### Scenario: Variables antes que componentes
- **WHEN** el panel adopta sus estilos
- **THEN** las variables de color y la base van antes que los estilos de cualquier componente

#### Scenario: Presupuestos de tamaño
- **WHEN** se mide el panel y el cargador con gzip nivel 9
- **THEN** el panel pesa como máximo 32064 bytes y el cargador como máximo 1946

### Requirement: Popup arrastrable
La biblioteca MUST ofrecer un popup arrastrable que el contenido use sin conocer cómo se mueve. Se agarra por su asa, sigue al puntero mientras se mantiene pulsado y MUST quedar dentro de la ventana. La posición elegida se conserva mientras el popup muestre lo mismo, y vuelve a su sitio cuando cambia aquello a lo que acompaña. La caja de envío, la lista de picks, la ventana de respuesta y la tarjeta de avance y resultado MUST usarlo.

#### Scenario: Arrastrar por el asa
- **WHEN** el usuario pulsa el asa de un popup, mueve el puntero y suelta
- **THEN** el popup queda donde lo soltó

#### Scenario: Cerca del borde
- **WHEN** el usuario arrastra el popup más allá del borde de la ventana
- **THEN** el popup se queda entero dentro de la ventana

#### Scenario: El contenido sigue usable
- **WHEN** el usuario arrastra sobre el texto del popup, fuera del asa
- **THEN** el popup no se mueve

#### Scenario: Cambia lo que acompaña
- **WHEN** un popup movido pasa a acompañar a otro elemento
- **THEN** aparece junto al nuevo elemento
