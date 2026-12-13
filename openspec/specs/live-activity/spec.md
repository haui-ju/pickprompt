# live-activity Specification

## Purpose
Mostrar en el panel qué hace Claude mientras atiende un pedido, sin gastar tokens y sin salir de la máquina.

## Requirements

### Requirement: Actividad mientras hay un pedido
El sistema MUST mostrar en el panel las lecturas, búsquedas y ediciones de Claude mientras haya un pedido sin responder, enviando la acción y el nombre del archivo o el patrón, o la descripción en el caso de un comando, y MUST NOT enviar el contenido de los archivos.

#### Scenario: Claude lee un archivo
- **WHEN** Claude lee un archivo mientras atiende un pedido
- **THEN** el panel muestra que lo está leyendo

#### Scenario: Sin pedido pendiente
- **WHEN** Claude usa una herramienta y no hay ningún pedido pendiente
- **THEN** no se muestra nada

### Requirement: No estorbar a Claude
El comando de actividad MUST terminar sin error y sin escribir en la salida, aunque no haya servidor o la entrada no sea válida.

#### Scenario: Servidor apagado
- **WHEN** el hook se ejecuta sin servidor en marcha
- **THEN** el comando termina con código 0 y sin salida

### Requirement: Registro de los hooks
El comando de actividad MUST anotar cada ejecución en `.pickprompt/hooks.log` con la hora, el hook, la herramienta y el resultado, y MUST NOT guardar el texto ni el contenido de archivos.

#### Scenario: Comprobar que los hooks se disparan
- **WHEN** Claude usa una herramienta mientras la skill está activa
- **THEN** queda una línea en el registro

### Requirement: Respuesta de varias líneas
La respuesta a una pregunta MUST poder enviarse completa en un solo `reply`, con varias líneas, y el panel MUST conservar sus saltos de línea. El sistema MUST NOT enviar al panel el texto del chat de Claude.

#### Scenario: Pregunta sobre la interfaz
- **WHEN** el usuario pregunta algo desde el panel
- **THEN** recibe la explicación completa como respuesta, sin mensajes ajenos del chat

### Requirement: Comandos sin descripción
El sistema MUST mostrar un comando Bash sin descripción con su primera línea recortada a 80 caracteres, y MUST ignorar los comandos de `pickprompt`.

#### Scenario: Comando sin descripción
- **WHEN** Claude ejecuta `sed -n 1,20p app/page.tsx` sin descripción
- **THEN** el panel muestra ese comando

#### Scenario: Comando largo
- **WHEN** el comando supera 80 caracteres
- **THEN** el panel muestra los primeros 79 y `…`

#### Scenario: Respuesta de Claude
- **WHEN** el comando es de `pickprompt`
- **THEN** no se muestra nada

### Requirement: Actividad de subagentes
El sistema MUST mostrar en el panel que un subagente está trabajando al lanzarse, con su modelo y su descripción.

#### Scenario: Subagente con modelo
- **WHEN** Claude lanza un subagente con `model` haiku y descripción "Mejorar el input"
- **THEN** el panel muestra "Subagente (haiku): Mejorar el input"

#### Scenario: Subagente sin modelo
- **WHEN** el subagente no indica modelo
- **THEN** el panel muestra "Subagente: " y la descripción
