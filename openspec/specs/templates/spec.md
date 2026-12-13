# templates Specification

## Purpose

Que cada proyecto defina sus tipos de pedido en archivos de texto: cómo se llaman, qué icono llevan y qué reglas debe seguir Claude al atenderlos y al responder.

## Requirements

### Requirement: Tipos desde archivos
Cada `.md` de `.pickprompt/templates/`, salvo `common.md`, MUST ser un tipo con `name`, `icon`, `default` y `order`; el nombre del archivo es su clave.

#### Scenario: Tipo nuevo
- **WHEN** el usuario añade `estilos.md`
- **THEN** aparece como opción sin reiniciar el servidor

#### Scenario: Icono desconocido
- **WHEN** `icon` falta o no es uno de los diez
- **THEN** se usa `edit`

#### Scenario: Archivo mal escrito
- **WHEN** la cabecera de un archivo no se puede leer
- **THEN** ese tipo no se ofrece y `serve` avisa de cuál es

### Requirement: Tipos por defecto
Sin carpeta de plantillas MUST ofrecerse Normal, Preguntar e Insertar, y `init` MUST crear sus archivos y `common.md` sin sobrescribir los que existan. Las reglas por defecto comunes MUST ordenar preguntar con `question`, no inventar, cuando falta un dato; las de Insertar MUST ordenar usar `position` si llega y preguntar si no está claro dónde va.

#### Scenario: Instalación anterior
- **WHEN** un proyecto instalado no tiene la carpeta
- **THEN** ofrece los tres tipos igual

#### Scenario: Archivo editado
- **WHEN** se ejecuta `init` y `ask.md` ya existe
- **THEN** no se toca

#### Scenario: Falta un dato
- **WHEN** un pedido necesita un dato que no está en el código
- **THEN** las reglas que recibe Claude le ordenan responder `question`

### Requirement: Las reglas viajan con el pedido
El evento que recibe el agente MUST incluir las reglas comunes seguidas de las del tipo elegido, leídas en el momento de entregarlo.

#### Scenario: Regla cambiada
- **WHEN** el usuario edita `common.md` y envía otro pedido
- **THEN** el agente recibe el texto nuevo

#### Scenario: Preguntar
- **WHEN** el pedido es de tipo `ask`
- **THEN** sus reglas piden no modificar archivos

### Requirement: Ruta de la página
El evento MUST incluir la ruta de la página sin parámetros ni fragmento.

#### Scenario: Dirección con parámetros
- **WHEN** el usuario envía desde `/rooms?id=5#precio`
- **THEN** el agente recibe `/rooms`

### Requirement: Reglas del proyecto
La skill MUST ordenar a Claude leer las reglas del proyecto antes de editar.

#### Scenario: Cambio de código
- **WHEN** llega un pedido que edita
- **THEN** Claude tiene en cuenta `CLAUDE.md` y `.claude/rules/`

### Requirement: Modelo por plantilla
Una plantilla MAY indicar `model` en su cabecera, y el evento que recibe el agente MUST incluirlo solo cuando la plantilla lo define, leído en el momento de entregarlo.

#### Scenario: Con modelo
- **WHEN** la plantilla del pedido indica `model: haiku`
- **THEN** el evento que recibe el agente trae `model` con `haiku`

#### Scenario: Sin modelo
- **WHEN** la plantilla no indica `model`
- **THEN** el evento no trae `model`

#### Scenario: Cambiado sin reiniciar
- **WHEN** el usuario edita `model` en la plantilla y envía otro pedido
- **THEN** el agente recibe el valor nuevo

### Requirement: Plantilla que pide los estilos
Una plantilla MUST poder pedir los estilos computados con `styles:` en su encabezado, como `true` (conjunto por defecto) o como lista de propiedades CSS, y el resumen que recibe el panel MUST incluir la lista resuelta. Los nombres que no sean propiedades CSS MUST descartarse.

#### Scenario: styles true
- **WHEN** una plantilla declara `styles: true`
- **THEN** su resumen trae el conjunto por defecto de propiedades

#### Scenario: Lista propia
- **WHEN** declara `styles: color, padding`
- **THEN** su resumen trae solo `color` y `padding`

#### Scenario: Nombre inválido
- **WHEN** la lista incluye `color; x`
- **THEN** ese nombre se descarta y los demás se conservan

#### Scenario: Sin styles
- **WHEN** la plantilla no declara `styles`
- **THEN** su resumen no trae lista
