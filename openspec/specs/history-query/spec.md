# history-query Specification

## Purpose

Que el usuario encuentre un pedido pasado o limpie el historial en lenguaje normal, sin que Claude tenga que leer todos los archivos.

## Requirements

### Requirement: Buscar en el historial
`pickprompt history` MUST imprimir una línea por entrada con su fecha, hora, tipo, estado, prompt, página, etiqueta, archivos cambiados y la ruta de su `entry.md`, y MUST poder filtrar por estado, por texto y por fecha, y limitar cuántas muestra, con las más recientes primero.

#### Scenario: Sin filtros
- **WHEN** se ejecuta sin opciones
- **THEN** muestra las entradas más recientes primero, con un máximo por defecto

#### Scenario: Fallidos
- **WHEN** se filtra por estado `error`
- **THEN** solo salen las entradas con ese estado

#### Scenario: Por texto
- **WHEN** se busca "Deploy"
- **THEN** salen las entradas cuyo prompt, etiqueta, texto del elemento o archivos lo contienen

#### Scenario: Sin historial
- **WHEN** no existe la carpeta
- **THEN** no imprime nada y termina bien

### Requirement: Borrar el historial
`pickprompt history clear` MUST borrar las entradas más antiguas que un número de días, o todas, y con `--dry-run` MUST decir cuántas se borrarían sin borrar nada.

#### Scenario: Contar antes de borrar
- **WHEN** se ejecuta con `--older-than 10 --dry-run`
- **THEN** imprime cuántas entradas se borrarían y no borra ninguna

#### Scenario: Borrar por antigüedad
- **WHEN** se ejecuta con `--older-than 10`
- **THEN** se borran solo las de más de 10 días

#### Scenario: Borrar todo
- **WHEN** se ejecuta con `--all`
- **THEN** no queda ninguna entrada

#### Scenario: Sin criterio
- **WHEN** no se indica ni `--older-than` ni `--all`
- **THEN** falla con un mensaje y no borra nada

### Requirement: Subcomando history en la skill
`/pickprompt history` MUST mostrar sin ejecutar nada una tabla de lo que se puede pedir con ejemplos cuando no hay más texto; con una frase MUST buscar con `pickprompt history`; y para borrar MUST decir cuántas entradas se borrarán, pedir confirmación y solo entonces borrar.

#### Scenario: Sin texto
- **WHEN** el usuario escribe `/pickprompt history`
- **THEN** ve la tabla de lo que puede pedir y no se ejecuta ningún comando

#### Scenario: Borrado
- **WHEN** el usuario pide "borra lo de más de 10 días"
- **THEN** Claude dice cuántas se borrarán y espera su confirmación antes de borrar
