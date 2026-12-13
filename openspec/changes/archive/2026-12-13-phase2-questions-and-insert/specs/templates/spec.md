# Spec Delta

## MODIFIED Requirements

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
