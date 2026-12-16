## Purpose

Usar pickprompt con agentes distintos de Claude Code y reutilizar sus piezas en otras interfaces.

## ADDED Requirements

### Requirement: Puente hacia otro agente
`pickprompt bridge -- <comando>` MUST escuchar los pedidos y ejecutar el comando una vez por cada uno, sin intérprete de órdenes, pasándole por la entrada estándar las reglas del pedido, el evento y cómo responder. MUST enviar la salida del comando como respuesta: `done`, `answer` en las preguntas, `question` si trae un bloque de pregunta, y `error` si el comando falla. Los pedidos MUST atenderse de uno en uno.

#### Scenario: Agente que responde
- **WHEN** llega un pedido y el comando termina bien escribiendo un texto
- **THEN** el pedido queda `done` con ese texto

#### Scenario: Agente que falla
- **WHEN** el comando termina con error o no existe
- **THEN** el pedido queda `error` con el motivo y el puente sigue escuchando

#### Scenario: El agente ya respondió
- **WHEN** el propio comando usó `pickprompt reply`
- **THEN** el puente no cambia esa respuesta y sigue escuchando

#### Scenario: Sin comando
- **WHEN** se ejecuta `pickprompt bridge` sin comando
- **THEN** termina con error diciendo cómo se usa

### Requirement: Piezas como librería
El paquete MUST exportar `pickprompt/primitives`, con la descripción del elemento, su selector y sus marcos de origen para el navegador, y `pickprompt/source`, que convierte esos marcos en archivo y línea de un proyecto en Node, leyendo solo archivos del proyecto y direcciones locales.

#### Scenario: Otra interfaz
- **WHEN** una página importa `pickprompt/primitives` y describe un botón
- **THEN** obtiene su etiqueta, selector, texto y marcos de origen

#### Scenario: Resolver en Node
- **WHEN** se llama a `locateSource` con los marcos de un archivo del proyecto
- **THEN** devuelve su ruta relativa y su línea
