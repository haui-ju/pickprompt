# pick-ui Specification

## Purpose

La interfaz con la que el usuario elige un elemento y conversa sobre él sin apartar la vista de donde está.

## Requirements

### Requirement: Barra
La barra MUST mostrar Pick con su atajo, el estado del agente y la cola, el tema y minimizar, y MUST poder moverse sin salirse de la ventana y recordar su posición.

#### Scenario: Minimizar
- **WHEN** el usuario minimiza la barra
- **THEN** vuelve el botón de reposo en el mismo sitio

### Requirement: Resaltado al apuntar
Con Pick activo, el elemento bajo el puntero MUST resaltarse con su etiqueta y su componente si se conoce, sin modificar la app.

#### Scenario: Mover el puntero
- **WHEN** el puntero pasa de un elemento a otro
- **THEN** el resaltado y la etiqueta siguen al nuevo

#### Scenario: Pick apagado
- **WHEN** Pick no está activo
- **THEN** no hay resaltado ni oyentes del puntero

### Requirement: Caja junto al elemento
Tras elegir, la caja de texto MUST aparecer junto al elemento, dentro de la ventana, con la etiqueta, el modo y la ruta, y MUST cerrarse con `Esc`.

#### Scenario: Elemento en el borde
- **WHEN** el elemento está pegado al borde inferior
- **THEN** la caja aparece encima, entera

### Requirement: Avance en la esquina superior izquierda
Mientras Claude trabaja, el elemento MUST mostrar el brillo de carga y la actividad y el resultado MUST mostrarse en una tarjeta fija en la esquina superior izquierda de la ventana, igual que cualquier aviso tipo toast. El brillo MUST repetirse sin saltos.

#### Scenario: Desplazar la página
- **WHEN** el usuario desplaza la página mientras Claude trabaja
- **THEN** el brillo sigue al elemento y la tarjeta se queda arriba a la izquierda

### Requirement: Elegir debajo de una capa
Con Pick activo, `Tab` MUST apartar el elemento resaltado para elegir lo que tiene debajo, hasta dos niveles, sin modificar la app, y MUST restaurar al pulsarlo una vez más o al salir de su área.

#### Scenario: Botón que cubre un título
- **WHEN** el usuario apunta a un botón que cubre un título y pulsa `Tab`
- **THEN** se resalta el título y el clic lo elige

#### Scenario: Tercer Tab
- **WHEN** hay dos niveles apartados y pulsa `Tab`
- **THEN** vuelve a resaltarse lo de arriba

#### Scenario: Salir del área
- **WHEN** el puntero sale del área de lo apartado
- **THEN** el comportamiento vuelve a ser el normal

### Requirement: Elegir elementos deshabilitados o sin eventos de puntero
Con Pick activo MUST poder elegirse un elemento deshabilitado y uno con `pointer-events: none` que esté dentro del elemento que recibe el clic.

#### Scenario: Botón deshabilitado
- **WHEN** el usuario hace clic en un botón deshabilitado con Pick activo
- **THEN** se abre la caja de petición para ese botón

### Requirement: Origen en la lista a la izquierda
En la lista de picks el tooltip del origen MUST salir a la izquierda del panel, a la altura de su fila.

#### Scenario: Cursor sobre un origen
- **WHEN** el usuario pasa el cursor sobre el origen de un pick de la lista
- **THEN** el tooltip aparece junto al borde izquierdo del panel
