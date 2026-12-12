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
El overlay MUST mostrar una caja de texto y un botón enviar tras seleccionar un elemento, y MUST enviar al servidor el texto con la etiqueta y el selector. El overlay MUST NOT enviar un prompt vacío.

#### Scenario: Envío válido
- **WHEN** el usuario escribe un texto y pulsa enviar
- **THEN** el servidor recibe un evento con el prompt, la etiqueta y el selector, y el overlay muestra el estado "enviado"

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
El overlay MUST avisar "sin agente conectado" mientras el servidor indique que no hay oyente, y MUST retirar el aviso cuando haya uno.

#### Scenario: Sin oyente
- **WHEN** el overlay se abre y no hay una sesión de Claude escuchando
- **THEN** el overlay muestra "sin agente conectado"

#### Scenario: Oyente que aparece
- **WHEN** una sesión de Claude empieza a escuchar con el overlay abierto
- **THEN** el overlay retira el aviso sin recargar la página

### Requirement: Aislamiento de la aplicación
El overlay MUST renderizarse dentro de un Shadow DOM, MUST NOT modificar el DOM ni los estilos de la aplicación anfitriona, y MUST NOT hacer peticiones a destinos que no sean el servidor local.

#### Scenario: Estilos de la app
- **WHEN** la aplicación define estilos globales agresivos
- **THEN** la apariencia del overlay no cambia

#### Scenario: Marca sobre el elemento
- **WHEN** el overlay marca un elemento en verde o rojo
- **THEN** la marca se dibuja en el overlay y los atributos y estilos del elemento de la app no cambian
