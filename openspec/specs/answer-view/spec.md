# answer-view Specification

## Purpose

Mostrar la respuesta a una pregunta de forma ordenada junto al elemento, permitir seguir preguntando y llevar al usuario a los archivos que menciona.

## Requirements

### Requirement: Ventana de respuesta
La respuesta a una pregunta MUST mostrarse en una ventana junto al elemento, dentro de la pantalla, que se cierra con su botón, con `Esc` o al hacer clic fuera.

#### Scenario: Llega la respuesta
- **WHEN** Claude responde a una pregunta
- **THEN** la ventana se abre con la respuesta

### Requirement: Bloques con formato
La ventana MUST mostrar conclusión, secciones, tablas, código con copiar, endpoint, archivos, aviso y pregunta con opciones; lo que no reconozca MUST verse como texto y MUST NOT interpretarse como HTML.

#### Scenario: Bloque mal escrito
- **WHEN** un bloque no sigue el formato
- **THEN** su contenido se ve como texto

#### Scenario: HTML en la respuesta
- **WHEN** la respuesta contiene etiquetas HTML
- **THEN** se ven como texto

#### Scenario: Demasiado contenido
- **WHEN** una tabla, un código o una lista de archivos superan su límite
- **THEN** se muestra un extracto y cuántos quedan fuera

#### Scenario: Pregunta con opciones
- **WHEN** la respuesta trae un bloque `question` válido
- **THEN** se ven la pregunta y sus opciones como botones, y la primera indica que es la recomendada

### Requirement: Seguir preguntando
La ventana MUST permitir enviar otra pregunta, que MUST ser de modo Preguntar y referirse a la anterior, y MUST mostrar las respuestas en orden.

#### Scenario: Repregunta
- **WHEN** el usuario escribe en la ventana y pulsa `Enter`
- **THEN** la nueva respuesta aparece debajo de la anterior

### Requirement: Abrir en el editor
Cada archivo de una respuesta MUST poder abrirse en el editor en su línea, y el servidor MUST abrir únicamente archivos existentes dentro del proyecto.

#### Scenario: Archivo del proyecto
- **WHEN** el usuario pulsa un archivo de la respuesta
- **THEN** el editor lo abre en esa línea

#### Scenario: Archivo fuera del proyecto
- **WHEN** la petición apunta fuera del proyecto
- **THEN** no se abre nada

### Requirement: Resultado con formato
El resultado de un cambio MUST mostrarse junto al elemento con el mismo formato que una respuesta, incluidos los archivos que se abren en el editor.

#### Scenario: Archivos cambiados
- **WHEN** Claude responde `done` con una frase y una lista de archivos
- **THEN** la tarjeta muestra la frase y cada archivo se puede abrir

#### Scenario: Texto plano
- **WHEN** el resultado es una frase sin formato
- **THEN** se ve como texto
