# overlay-roundtrip Specification

## Purpose
Overlay del navegador que permite elegir un elemento, escribir un prompt, enviarlo al servidor y ver sobre el elemento la respuesta de Claude, sin tocar el DOM ni los estilos de la aplicación.

## Requirements

### Requirement: Pick básico
El overlay MUST ofrecer un botón que active el modo Pick; con Pick activo, un clic sobre un elemento de la página MUST seleccionarlo y registrar su etiqueta y un selector que lo identifique.

#### Scenario: Selección de un elemento
- **WHEN** el usuario activa Pick y hace clic sobre un botón de la página
- **THEN** el overlay registra la etiqueta y el selector de ese elemento y no ejecuta la acción original del clic

#### Scenario: Pick desactivado
- **WHEN** Pick no está activo
- **THEN** los clics de la página se comportan con normalidad

### Requirement: Envío del prompt
El overlay MUST mostrar una caja de texto y un botón enviar tras seleccionar un elemento, y MUST enviar al servidor el texto con la etiqueta, el selector, el texto visible y las clases del elemento, y su ubicación en el código si se conoce. El overlay MUST NOT enviar un prompt vacío.

#### Scenario: Envío válido
- **WHEN** el usuario escribe un texto y pulsa enviar
- **THEN** el servidor recibe un evento con el prompt y los datos del elemento, y el overlay muestra el estado "enviado"

#### Scenario: Texto vacío
- **WHEN** el usuario pulsa enviar con la caja vacía
- **THEN** no se envía ningún evento

### Requirement: Respuesta visible sobre el elemento
Cuando llegue la respuesta del evento, el overlay MUST mostrar el mensaje y MUST marcar el elemento en verde si el estado es `done` o `answer`, y en rojo si es `error`, durante unos segundos.

#### Scenario: Respuesta hecha
- **WHEN** Claude responde `done` con un mensaje
- **THEN** el overlay muestra el mensaje y marca el elemento en verde, y la marca desaparece pasados unos segundos

#### Scenario: Respuesta con error
- **WHEN** Claude responde `error` o el evento expira sin respuesta
- **THEN** el overlay muestra el motivo y marca el elemento en rojo

### Requirement: Aviso de agente ausente
El overlay MUST avisar "sin agente conectado" mientras el servidor indique que no hay oyente, y "servidor apagado" mientras no pueda conectar con él, con colores distintos, y MUST retirar cada aviso cuando se resuelva.

#### Scenario: Sin oyente
- **WHEN** el overlay se abre y no hay una sesión de Claude escuchando
- **THEN** el overlay muestra "sin agente conectado"

#### Scenario: Oyente que aparece
- **WHEN** una sesión de Claude empieza a escuchar con el overlay abierto
- **THEN** el aviso desaparece

#### Scenario: Servidor apagado
- **WHEN** el servidor se apaga con el overlay abierto
- **THEN** el overlay muestra "servidor apagado" y, al volver, lo retira solo

### Requirement: Aislamiento de la aplicación
El overlay MUST renderizarse dentro de un Shadow DOM, MUST NOT modificar el DOM ni los estilos de la aplicación anfitriona, y MUST NOT hacer peticiones a destinos que no sean el servidor local.

#### Scenario: Estilos de la app
- **WHEN** la aplicación define estilos globales agresivos
- **THEN** la apariencia del overlay no cambia

#### Scenario: Marca sobre el elemento
- **WHEN** el overlay marca un elemento en verde o rojo
- **THEN** la marca se dibuja en el overlay y los atributos y estilos del elemento de la app no cambian

### Requirement: Campo de varias líneas
El campo en el que se escribe al agente MUST crecer con el texto hasta un alto máximo y desplazarse a partir de él, MUST enviar con `Enter` y MUST insertar un salto de línea con `Shift + Enter`.

#### Scenario: Enviar con Enter
- **WHEN** el usuario escribe un texto y pulsa `Enter`
- **THEN** el prompt se envía

#### Scenario: Salto de línea
- **WHEN** el usuario pulsa `Shift + Enter`
- **THEN** se añade una línea y no se envía nada

#### Scenario: Texto largo
- **WHEN** el texto supera el alto máximo
- **THEN** el campo deja de crecer y permite desplazarse

### Requirement: Tema según el sistema
El overlay MUST usar el tema claro u oscuro que pida el sistema operativo, sin modificar los estilos de la aplicación.

#### Scenario: Sistema en oscuro
- **WHEN** el sistema prefiere el tema oscuro
- **THEN** el panel se muestra con los colores del tema oscuro

### Requirement: Presupuesto de peso
El cargador MUST pesar como máximo 1,9 KB gzip y el panel como máximo 31,3 KB gzip (32064 bytes).

#### Scenario: Compilación
- **WHEN** se compila el overlay
- **THEN** los dos archivos respetan su límite

### Requirement: Tarjeta de avance y resultado movible
La tarjeta que muestra el avance y el resultado de un pedido MUST tener un asa arriba y poder arrastrarse, tanto mientras el pedido corre como con el resultado. Al terminar el pedido la tarjeta MUST seguir donde el usuario la dejó, y el botón de descartar MUST seguir funcionando.

#### Scenario: Mover mientras procesa
- **WHEN** el usuario arrastra la tarjeta mientras el pedido corre y luego llega la respuesta
- **THEN** el resultado se ve en la tarjeta en el lugar donde la dejó

#### Scenario: Descartar la tarjeta movida
- **WHEN** el usuario mueve la tarjeta con resultado y pulsa «Descartar»
- **THEN** la tarjeta se cierra
