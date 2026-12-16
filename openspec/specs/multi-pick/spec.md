# multi-pick Specification

## Purpose

Reunir varios picks de la página en un solo envío para que Claude los atienda juntos y ahorrar tokens.

## Requirements

### Requirement: Pines y bandeja de picks
La barra MUST tener un botón de multi-pick junto a Pick. Con él activo el modo pick MUST seguir activo tras cada clic y cada elemento elegido MUST marcarse con un pin numerado en su esquina superior derecha, vacío mientras no tenga texto. El usuario MUST poder abrir cada pick desde su pin, cambiar su texto y su tipo, quitarlo y ocultar los pines antes de enviar. Una bandeja sobre la barra MUST mostrar la cantidad de picks y ofrecer abrir la lista, vaciar y enviar todo.

#### Scenario: Elegir varios elementos
- **WHEN** el usuario activa el multi-pick y hace clic en tres elementos
- **THEN** quedan tres pines numerados 1, 2 y 3 vacíos y el modo pick sigue activo

#### Scenario: Escribir un pick desde su pin
- **WHEN** el usuario pasa el cursor por el pin 2 y escribe un texto
- **THEN** se abre la caja de ese pick con su número y su elemento, y al guardarla el pin deja de verse vacío

#### Scenario: Cada pick con su tipo
- **WHEN** el usuario cambia el tipo de un pick en su caja o en la lista
- **THEN** los demás picks conservan el suyo

#### Scenario: Quitar un pick
- **WHEN** el usuario quita el pick 1 de tres desde la lista
- **THEN** los otros dos pasan a ser 1 y 2 y sus pines cambian de número

#### Scenario: Ocultar pines
- **WHEN** el usuario pulsa el botón de ojo
- **THEN** los pines se ocultan y el botón pasa a "Mostrar pines"

#### Scenario: Salir del modo
- **WHEN** el usuario pulsa Escape o vuelve a pulsar el botón multi-pick
- **THEN** el modo termina y los picks se vacían

### Requirement: Envío único
"Enviar todo" MUST mandar los picks con texto en un solo evento con la lista `picks`, y MUST vaciar el borrador. Con un solo pick con texto MUST mandar el evento de siempre. En el modo de mensaje único MUST mandar todos los picks si el mensaje no está vacío.

#### Scenario: Tres picks en un evento
- **WHEN** hay tres picks con texto y el usuario pulsa "Enviar todo"
- **THEN** el servidor recibe un solo evento con tres `picks` en orden

#### Scenario: Pick sin texto
- **WHEN** uno de tres picks está vacío y el usuario envía
- **THEN** el evento lleva solo los dos picks con texto

#### Scenario: Un solo pick
- **WHEN** hay un único pick con texto
- **THEN** el evento no lleva `picks`

#### Scenario: Máximo de picks
- **WHEN** el evento trae más de 12 `picks` o menos de 2
- **THEN** el servidor lo rechaza como inválido

### Requirement: Claude recibe el conjunto
El evento que lee Claude MUST llevar los `picks` y, en `rules`, las reglas comunes una vez y las de cada tipo usado con el número de pick. `model` MUST pasarse solo si todos los tipos usados definen el mismo.

#### Scenario: Dos tipos distintos
- **WHEN** los picks usan Normal e Insertar
- **THEN** `rules` trae las comunes una vez y las de ambos tipos con su número de pick

#### Scenario: Modelos distintos
- **WHEN** un tipo define `model: haiku` y otro no
- **THEN** el evento no lleva `model`

### Requirement: Estado por pick
El servidor MUST leer del mensaje de respuesta un bloque `picks` con una línea `N estado | texto` por pick, quitarlo del mensaje y calcular el estado general. El panel MUST mostrar el estado de cada pick sobre su elemento.

#### Scenario: Todos resueltos
- **WHEN** Claude responde `done` con todos los picks en `done`
- **THEN** el estado general es `done` y cada elemento se marca como hecho

#### Scenario: Resultado parcial
- **WHEN** el pick 1 sale `done` y el 2 `error`
- **THEN** el estado general es `partial`, el 1 se marca como hecho y el 2 como error

#### Scenario: Todos fallan
- **WHEN** todos los picks salen `error`
- **THEN** el estado general es `error`

#### Scenario: Sin bloque
- **WHEN** la respuesta de un envío con picks no trae el bloque
- **THEN** el estado general es el que mandó Claude y no hay estado por pick

### Requirement: Mensaje único o por elemento
La lista de picks MUST tener un interruptor entre un mensaje único para todos los elementos (por defecto) y un mensaje por elemento. Al pasar a mensaje único los mensajes individuales MUST unirse con saltos de línea; al pasar a un mensaje por elemento el mensaje único MUST quedar en el primer elemento. Con mensaje único el evento MUST llevar el mensaje en `prompt` y los `picks` sin texto propio.

#### Scenario: Mensaje único por defecto
- **WHEN** el usuario elige tres elementos y escribe un mensaje
- **THEN** el evento lleva ese mensaje en `prompt` y tres `picks` sin `prompt`

#### Scenario: De por elemento a único
- **WHEN** hay mensajes "uno" y "dos" y el usuario cambia a mensaje único
- **THEN** el mensaje único es "uno" y "dos" en líneas separadas

#### Scenario: De único a por elemento
- **WHEN** hay un mensaje único y el usuario cambia a un mensaje por elemento
- **THEN** el primer elemento conserva ese mensaje y los demás quedan vacíos

### Requirement: Origen abreviado con tooltip
En la lista de picks y en la caja de petición el origen MUST mostrar el archivo y la línea si se encontraron o, si no, las tres últimas anidaciones del selector. Al pasar el cursor MUST salir un tooltip con el camino completo de cabecera y el HTML del elemento debajo.

#### Scenario: Sin archivo de origen
- **WHEN** el elemento no tiene archivo de origen y su selector tiene seis niveles
- **THEN** se muestran solo los tres últimos y el tooltip trae el selector completo

#### Scenario: Con archivo de origen
- **WHEN** el elemento tiene archivo y línea
- **THEN** se muestran el archivo y la línea y el tooltip los trae de cabecera

### Requirement: El tipo sigue al mensaje
El interruptor de mensaje único o por elemento MUST decidir también el tipo: con un mensaje para todos MUST haber un solo tipo y con un mensaje por elemento un tipo por elemento. Al pasar a mensaje único MUST valer el tipo más repetido entre los picks y, si empatan, el primero; al pasar a un mensaje por elemento todos MUST conservar ese tipo. Los picks nuevos MUST heredar el tipo común. El mensaje único y el tipo único MUST escribirse al pie de la lista, con el foco en el mensaje.

#### Scenario: Tipo único por defecto
- **WHEN** hay dos picks y se abre la lista
- **THEN** hay un solo selector de tipo, al pie

#### Scenario: Gana el más repetido
- **WHEN** los tipos son pregunta, normal y normal y se pasa a mensaje único
- **THEN** los tres quedan en normal

#### Scenario: Foco en el mensaje
- **WHEN** se abre la lista con mensaje único
- **THEN** el campo del mensaje tiene el foco

### Requirement: Origen de los picks múltiples
Cada pick de un multi-pick MUST recibir su archivo y línea al resolverse y mostrarlos en la lista y en su caja.

#### Scenario: Archivo resuelto
- **WHEN** el servidor encuentra el archivo de un pick ya marcado
- **THEN** la lista muestra el archivo y la línea

### Requirement: Uso de la lista y la caja de un pick
Al activar el multi-pick la lista de picks MUST abrirse sola. Vaciar o enviar MUST borrar también el mensaje único. La caja de un pick MUST traer al pie los interruptores del multi-pick. La lista y la caja MUST poder moverse con un asa sin salirse de la ventana.

#### Scenario: Lista al activar
- **WHEN** el usuario activa el multi-pick
- **THEN** la lista de picks se muestra

#### Scenario: Vaciar
- **WHEN** hay un mensaje único guardado y el usuario pulsa Vaciar
- **THEN** el mensaje queda vacío

#### Scenario: Mover la lista
- **WHEN** el usuario arrastra el asa de la lista
- **THEN** la lista se mueve y no se sale de la ventana

### Requirement: Enviar desde la lista
El pie de la lista de picks MUST tener un botón para enviar todos los picks, junto al mensaje, desactivado mientras no haya mensaje.

#### Scenario: Enviar con el pie
- **WHEN** hay un mensaje único y el usuario pulsa el botón de enviar de la lista
- **THEN** se envían todos los picks con ese mensaje

### Requirement: Tipo y posición por pick
Con un mensaje por elemento el evento MUST llevar, en cada pick, su mensaje, tipo y posición. La lista MUST mostrar el selector de posición en los picks de tipo Insertar.

#### Scenario: Tipos distintos
- **WHEN** hay un pick en Preguntar y otro en Insertar con posición derecha y se envía todo junto
- **THEN** el evento lleva los picks con `ask` e `insert` (posición `right`)

### Requirement: Enviar en cola
Con un mensaje por elemento la lista MUST ofrecer un interruptor para enviar los picks en cola: un evento por pick, en orden, cada uno como un pedido independiente. Apagado (por defecto) MUST enviarse todo junto en un solo evento. Si un envío falla MUST detenerse y conservar los picks. El interruptor MUST NOT mostrarse con mensaje único. La respuesta de cada pick de la cola MUST verse en la tarjeta de resultado, sin ventana de respuesta ni "Seguir preguntando".

#### Scenario: Cola de tres picks
- **WHEN** hay tres picks con mensaje, el interruptor está activo y el usuario envía
- **THEN** el servidor recibe tres eventos sin `picks`, en el orden de los pines

#### Scenario: Fallo a mitad
- **WHEN** el segundo envío falla
- **THEN** no se envía el tercero y los picks se conservan

#### Scenario: Mensaje único
- **WHEN** el mensaje es único
- **THEN** no hay interruptor de enviar uno por uno

#### Scenario: Respuesta de un pick de la cola
- **WHEN** Claude responde a uno de los pedidos de la cola
- **THEN** el resultado se ve en la tarjeta de resultado y no se abre la ventana de respuesta

### Requirement: Cargando en tandas y colas
Una tanda MUST mostrar el cargando en todos sus elementos a la vez, con su número, y una cola MUST marcar con el contorno punteado los elementos que esperan su turno.

#### Scenario: Enviar una tanda
- **WHEN** el usuario envía una tanda de tres picks
- **THEN** los tres elementos cargan a la vez, cada uno con su número

#### Scenario: Enviar en cola
- **WHEN** el usuario envía tres picks en cola
- **THEN** el elemento atendido carga, los que esperan se ven punteados y los terminados quedan en hecho

### Requirement: Respuesta de la tanda
La respuesta a una tanda, un evento con todos los picks, MUST abrir la ventana de respuesta, movible y con "Seguir preguntando", junto a la caja que engloba todos los picks, y MUST conservar las marcas numeradas de cada pick. Seguir preguntando MUST enviar un pedido normal encadenado a la tanda (`replyTo`), anclado al primer pick, y su respuesta MUST añadirse debajo en la misma ventana.

#### Scenario: Llega la respuesta de una tanda
- **WHEN** Claude responde a una tanda de tres picks
- **THEN** se abre la ventana de respuesta junto a la caja que engloba los tres elementos y cada pick conserva su marca

#### Scenario: Seguir preguntando tras una tanda
- **WHEN** el usuario escribe en la ventana de la tanda y pulsa `Enter`
- **THEN** se envía un pedido con `replyTo` igual al id de la tanda y la respuesta aparece debajo de la anterior

#### Scenario: Tanda interrumpida
- **WHEN** el servidor avisa de que una tanda quedó interrumpida
- **THEN** la ventana de respuesta muestra el aviso de pedido interrumpido
