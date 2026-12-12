# Spec Delta

## Purpose
Skill `pickprompt` distribuible con `npx skills add`, con subcomandos para instalar pickprompt en un proyecto, escuchar los prompts del navegador y detener la escucha.

## ADDED Requirements

### Requirement: Skill descubrible
El repositorio MUST exponer la skill `pickprompt` de forma que `npx skills add` pueda instalarla en un proyecto, con todos sus archivos.

#### Scenario: Instalación de la skill
- **WHEN** se ejecuta `npx skills add haui-ju/pickprompt --skill pickprompt` en un proyecto
- **THEN** `/pickprompt` queda disponible en Claude Code con sus archivos de referencia

### Requirement: Subcomandos
La skill MUST publicar una tabla de subcomandos: sin argumento escucha, `init` instala y prepara el proyecto, y `stop` detiene la escucha. Ante un argumento desconocido MUST mostrar la tabla sin ejecutar nada.

#### Scenario: Argumento desconocido
- **WHEN** el usuario escribe `/pickprompt otra-cosa`
- **THEN** la skill muestra los subcomandos y no ejecuta comandos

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
`/pickprompt init` MUST instalar el paquete desde GitHub, ejecutar `pickprompt init` y decir al usuario cómo arrancar el servidor y la escucha. MUST NOT editar el layout por su cuenta ni ejecutar comandos de git.

#### Scenario: Proyecto limpio
- **WHEN** el usuario ejecuta `/pickprompt init` en un proyecto Next sin pickprompt
- **THEN** el proyecto queda con el paquete, la línea del overlay y `.pickprompt/` ignorado, y el usuario recibe los pasos siguientes

#### Scenario: Fallo de instalación
- **WHEN** la instalación o `init` fallan
- **THEN** la skill muestra el error y se detiene sin intentar ediciones manuales
