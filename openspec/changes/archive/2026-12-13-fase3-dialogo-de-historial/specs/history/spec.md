# Spec Delta

## ADDED Requirements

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
