# history-dialog Specification

## Purpose
Diálogo del panel para consultar el historial de pedidos desde la página (lista paginada, filtros, detalle y reejecución de fallidos), cargado bajo demanda.

## Requirements

### Requirement: Diálogo de historial
La barra MUST tener un botón que abre un diálogo con los pedidos del historial, del más reciente al más antiguo, de 20 en 20, y MUST pedir los datos al servidor solo al abrirlo. El código del diálogo MUST descargarse solo la primera vez que se pulsa el botón.

#### Scenario: Abrir el historial
- **WHEN** el usuario pulsa Historial
- **THEN** el diálogo muestra los 20 pedidos más recientes con fecha, tipo, estado y texto

#### Scenario: Cargar más
- **WHEN** hay más de 20 pedidos y el usuario pulsa "Cargar más"
- **THEN** se añaden los siguientes 20 a la lista

#### Scenario: Sin abrirlo
- **WHEN** el usuario nunca pulsa Historial
- **THEN** no se descarga `history.js` ni se consulta el historial

#### Scenario: Historial vacío
- **WHEN** no hay pedidos
- **THEN** el diálogo lo dice

### Requirement: Filtros del historial
El diálogo MUST filtrar con un desplegable de selección múltiple que tenga una opción por cada plantilla y la opción "Fallidos", y con una búsqueda por texto. Una entrada de multi-pick MUST aparecer al filtrar por cualquiera de los tipos de sus picks.

#### Scenario: Filtrar por tipo
- **WHEN** el usuario marca el tipo Insertar
- **THEN** solo se listan los pedidos de ese tipo

#### Scenario: Varios tipos
- **WHEN** el usuario marca Insertar y Preguntar
- **THEN** se listan los de cualquiera de los dos

#### Scenario: Multi-pick
- **WHEN** una entrada de tres picks usa Normal e Insertar y el usuario filtra por Insertar
- **THEN** la entrada aparece

#### Scenario: Fallidos
- **WHEN** el usuario marca "Fallidos"
- **THEN** solo se listan los pedidos en error, parciales o interrumpidos

#### Scenario: Búsqueda
- **WHEN** el usuario escribe un texto del prompt, de la respuesta o de un archivo cambiado
- **THEN** se listan los pedidos que lo contienen

### Requirement: Abrir una entrada
Al abrir una entrada el diálogo MUST mostrar su conversación y respuestas con las vistas de la respuesta del panel, y MUST NOT enviar nada a Claude.

#### Scenario: Releer una respuesta
- **WHEN** el usuario abre un pedido terminado
- **THEN** ve su respuesta con bloques, archivos y adjuntos y no se crea ningún evento

#### Scenario: Conversación
- **WHEN** la entrada tiene una pregunta de Claude y su respuesta
- **THEN** se ven las dos rondas en orden

### Requirement: Reejecutar un pedido fallido
Un pedido en error, parcial o interrumpido MUST poder reejecutarse a mano. El servidor MUST crear un evento nuevo con los datos de la entrada y la marca `rerunOf`, y Claude MUST localizar el elemento en el código actual y responder `error` sin cambiar nada si ya no existe o hay varios posibles.

#### Scenario: Reejecutar
- **WHEN** el usuario pulsa Reejecutar en un pedido fallido
- **THEN** Claude recibe un evento con el mismo prompt, tipo y elemento y `rerunOf` con el id original, y el diálogo avisa de que se envió

#### Scenario: Solo los fallidos
- **WHEN** el pedido terminó bien
- **THEN** no se ofrece Reejecutar y el servidor rechaza la petición como no reejecutable

#### Scenario: Sin agente
- **WHEN** no hay agente conectado
- **THEN** el diálogo dice que no se envió
