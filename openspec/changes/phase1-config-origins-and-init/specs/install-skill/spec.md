# Spec Delta

## MODIFIED Requirements

### Requirement: Instalación con init
`/pickprompt init` MUST instalar el paquete desde GitHub, ejecutar `pickprompt init` con las respuestas del usuario y decir cómo arrancar el servidor y la escucha. MUST NOT editar el layout por su cuenta ni ejecutar comandos de git.

#### Scenario: Proyecto limpio
- **WHEN** el usuario ejecuta `/pickprompt init` en un proyecto Next sin pickprompt
- **THEN** el proyecto queda con el paquete, la línea del overlay y `config.yaml`, y el usuario recibe los pasos siguientes

#### Scenario: Fallo de instalación
- **WHEN** la instalación o `init` fallan
- **THEN** la skill muestra el error y se detiene sin intentar ediciones manuales

## ADDED Requirements

### Requirement: Formulario de instalación
`/pickprompt init` MUST preguntar, con una opción recomendada en cada caso, la raíz de la app, sus direcciones, el puerto y la condición de desarrollo, MUST NOT continuar sin respuesta y MUST NOT leer archivos `.env`.

#### Scenario: Sin respuesta
- **WHEN** el usuario no contesta la condición de desarrollo
- **THEN** no se instala ni se cambia nada

#### Scenario: Puerto ocupado
- **WHEN** el 4300 está ocupado
- **THEN** la opción recomendada es el siguiente puerto libre

### Requirement: Permisos de Claude
`/pickprompt init` MUST preguntar antes de añadir en `.claude/settings.local.json` las reglas de `serve`, `stats`, `poll`, `reply` y `activity`, y MUST NOT añadirlas sin un "sí".

#### Scenario: El usuario acepta
- **WHEN** el usuario responde que sí
- **THEN** se añaden esas reglas sin quitar las que hubiera

### Requirement: Desinstalación por la skill
`/pickprompt remove` MUST confirmar antes de ejecutar `pickprompt remove` y MUST ofrecer quitar el paquete y las reglas de permiso.

#### Scenario: Confirmar
- **WHEN** el usuario rechaza la confirmación
- **THEN** no se cambia nada
