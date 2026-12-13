# Spec Delta

## MODIFIED Requirements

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
