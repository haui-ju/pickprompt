# install-skill Specification

## Purpose
Skill `pickprompt` distribuible con `npx skills add`, con subcomandos para instalar pickprompt en un proyecto, levantar el servidor y escuchar, y apagarlo.

## Requirements

### Requirement: Skill descubrible
El repositorio MUST exponer la skill `pickprompt` de forma que `npx skills add` pueda instalarla en un proyecto, con todos sus archivos.

#### Scenario: Instalación de la skill
- **WHEN** se ejecuta `npx skills add haui-ju/pickprompt --skill pickprompt -a claude-code` en un proyecto
- **THEN** `/pickprompt` queda disponible en Claude Code con sus archivos de referencia

### Requirement: Subcomandos
La skill MUST ofrecer `init`, `live` y `stop`. Sin argumento o con uno desconocido MUST mostrar la tabla de subcomandos sin ejecutar nada.

#### Scenario: Sin argumento
- **WHEN** el usuario escribe `/pickprompt`
- **THEN** la skill muestra los subcomandos, dice por cuál empezar y no ejecuta comandos

#### Scenario: Argumento desconocido
- **WHEN** el usuario escribe `/pickprompt otra-cosa`
- **THEN** la skill muestra los subcomandos y no ejecuta comandos

### Requirement: Levantar y apagar
`/pickprompt live` MUST arrancar el servidor en segundo plano si no está en marcha y escuchar los eventos. `/pickprompt stop` MUST detener la escucha y el servidor que `live` arrancó, y MUST NOT apagar uno que ya estaba en marcha ni la app del usuario.

#### Scenario: Live sin servidor
- **WHEN** el usuario escribe `/pickprompt live` sin servidor en marcha
- **THEN** quedan el servidor y la escucha activos

#### Scenario: Stop
- **WHEN** el usuario escribe `/pickprompt stop` tras un `live`
- **THEN** la escucha y el servidor arrancado por `live` quedan detenidos

### Requirement: Confirmación de la raíz del proyecto
Antes de instalar o modificar nada, `/pickprompt init` MUST mostrar la raíz de proyecto detectada y pedir confirmación. Si no encuentra ninguna o hay varias, MUST pedir al usuario que la indique.

#### Scenario: Raíz encontrada
- **WHEN** hay una sola app Next en la carpeta actual
- **THEN** la skill muestra su ruta y el layout que cambiará, y espera la confirmación antes de actuar

#### Scenario: Raíz no encontrada o ambigua
- **WHEN** no hay ninguna app Next o hay varias
- **THEN** la skill pide la ruta y no instala ni modifica nada hasta tenerla

#### Scenario: Usuario no confirma
- **WHEN** el usuario rechaza la ruta propuesta
- **THEN** la skill pide otra ruta o se detiene sin cambios

### Requirement: Instalación con init
`/pickprompt init` MUST instalar el paquete desde GitHub, ejecutar `pickprompt init` con las respuestas del usuario y decir cómo arrancar el servidor y la escucha. MUST NOT editar el layout por su cuenta ni ejecutar comandos de git.

#### Scenario: Proyecto limpio
- **WHEN** el usuario ejecuta `/pickprompt init` en un proyecto Next sin pickprompt
- **THEN** el proyecto queda con el paquete, la línea del overlay y `config.yaml`, y el usuario recibe los pasos siguientes

#### Scenario: Fallo de instalación
- **WHEN** la instalación o `init` fallan
- **THEN** la skill muestra el error y se detiene sin intentar ediciones manuales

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
