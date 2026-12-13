# Spec Delta

## ADDED Requirements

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
