# history Specification

## Purpose

Que cada pedido y su resultado queden guardados en el proyecto, de forma que se puedan leer y consultar después, sin guardar datos sensibles de la página.

## Requirements

### Requirement: Una carpeta por prompt
El servidor MUST guardar cada prompt en `.pickprompt/history/<AAAAMMDD>-<HHMM>-<id>/` con `entry.json` como única fuente y `entry.md` generado desde él.

#### Scenario: Pedido enviado
- **WHEN** el usuario envía un pedido
- **THEN** existe su carpeta con `entry.json` y `entry.md`, y `entry.md` refleja lo mismo que el JSON

#### Scenario: Entrada actualizada
- **WHEN** Claude responde
- **THEN** la misma entrada incluye la respuesta y el tiempo que tardó

### Requirement: Contenido de la entrada
La entrada MUST incluir el prompt, la ruta de la página sin parámetros, el tipo de cambio, la etiqueta, el selector y el texto visible del elemento, su origen en código si se conoce, el estado, la fecha y hora con segundos y el tiempo de respuesta. MUST NOT incluir HTML, parámetros de la URL, cookies ni valores de formularios.

#### Scenario: Dirección con parámetros
- **WHEN** el usuario envía desde `/rooms?id=5#precio`
- **THEN** la entrada guarda `/rooms`

#### Scenario: Origen en código
- **WHEN** el elemento tiene archivo y línea
- **THEN** la entrada los guarda

### Requirement: Respuesta completa de Claude
La entrada MUST guardar los pasos que Claude fue anunciando, la respuesta como lista de bloques tipados, el resumen, el motivo si falló y todos los archivos cambiados con lo que se hizo en cada uno, tomados del mensaje de `reply` sin el límite de la vista del panel.

#### Scenario: Cambio hecho
- **WHEN** Claude responde `done` con una lista bajo `## Archivos`
- **THEN** la entrada lista esos archivos aparte, cada uno con su nota

#### Scenario: Más archivos de los que muestra el panel
- **WHEN** Claude responde `done` con más de cuatro archivos bajo `## Archivos`
- **THEN** la entrada lista todos

#### Scenario: Pedido fallido
- **WHEN** Claude responde `error` con un motivo
- **THEN** la entrada guarda el estado `error` y el motivo

### Requirement: Un solo registro por conversación
Las repreguntas y las contestaciones a una pregunta de Claude MUST guardarse en la misma entrada que el pedido que las originó, y un reintento MUST guardar el id del pedido original.

#### Scenario: Repregunta
- **WHEN** el usuario sigue preguntando sobre una respuesta
- **THEN** la nueva pregunta y su respuesta se añaden a la entrada de la primera

#### Scenario: Reintento
- **WHEN** el usuario reintenta un pedido interrumpido
- **THEN** la entrada nueva guarda el id del original

### Requirement: Lo que no salió bien también queda
Los pedidos rechazados, fallidos e interrumpidos MUST quedar en el historial, y al arrancar el servidor MUST marcar como `interrupted` las entradas que quedaron a medias.

#### Scenario: Servidor reiniciado
- **WHEN** el servidor arranca y una entrada está pendiente o en curso
- **THEN** pasa a `interrupted`

#### Scenario: Pedido fallido
- **WHEN** un pedido termina en `error`
- **THEN** tiene su entrada con ese estado

### Requirement: Entrada de un envío con varios picks
El historial MUST guardar un envío con varios picks como una sola entrada que lista cada pick numerado con su tipo, posición, elemento, instrucción y estado, y MUST admitir el estado general `partial`.

#### Scenario: Envío de tres picks
- **WHEN** se envían tres picks juntos
- **THEN** hay una sola carpeta de historial cuyo `entry.json` tiene `picks` con tres elementos y `entry.md` los lista numerados

#### Scenario: Resultado parcial
- **WHEN** unos picks salen bien y otros fallan
- **THEN** la entrada queda en estado `partial` y cada pick con el suyo

### Requirement: Adjuntos en la entrada
La entrada del historial MUST incluir la lista de sus adjuntos (nombre, tipo, ruta y pick) en `entry.json` y en `entry.md`, y sus archivos MUST vivir en la carpeta de la entrada, de modo que borrar la entrada los borra.

#### Scenario: Entrada con adjuntos
- **WHEN** un pedido con una captura se guarda en el historial
- **THEN** la carpeta de la entrada tiene `images/` con la captura y `entry.md` la lista

#### Scenario: Borrar el historial
- **WHEN** se ejecuta `history clear`
- **THEN** también desaparecen los adjuntos

### Requirement: Consulta del historial desde la página
El servidor MUST ofrecer la lista del historial por páginas con filtros de tipo (de la entrada o de cualquiera de sus picks), fallidos y texto, la lectura de una entrada completa y la reejecución de una fallida, todo con el token de la sesión.

#### Scenario: Página de resultados
- **WHEN** se pide `/history?limit=20&offset=20`
- **THEN** devuelve los resultados 21 a 40 más recientes y el total

#### Scenario: Entrada completa
- **WHEN** se pide `/history/<id>`
- **THEN** devuelve el contenido de su `entry.json`

#### Scenario: Entrada inexistente
- **WHEN** se pide una entrada que no existe
- **THEN** responde 404

#### Scenario: Reejecutar sin haber fallado
- **WHEN** se pide reejecutar una entrada que terminó bien
- **THEN** responde 409 y no crea ningún evento
