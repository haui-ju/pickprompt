## MODIFIED Requirements

### Requirement: Confirmación de la raíz del proyecto
Antes de instalar o modificar nada, `/pickprompt init` MUST mostrar la app detectada, con su framework y el archivo que cambiará, y pedir confirmación. Con varias apps MUST ofrecerlas para elegir. Si no encuentra ninguna, MUST pedir al usuario que la indique.

#### Scenario: Raíz encontrada
- **WHEN** hay una sola app reconocida en la carpeta actual
- **THEN** la skill muestra su ruta, su framework y el archivo que cambiará, y espera la confirmación

#### Scenario: Raíz no encontrada o ambigua
- **WHEN** no hay ninguna app reconocida o hay varias
- **THEN** la skill pide elegir o indicar la ruta y no instala ni modifica nada hasta tenerla

#### Scenario: Usuario no confirma
- **WHEN** el usuario rechaza la ruta propuesta
- **THEN** la skill pide otra ruta o se detiene sin cambios

### Requirement: Instalación con init
`/pickprompt init` MUST instalar el paquete desde GitHub con el gestor del proyecto, ejecutar `pickprompt init` con las respuestas del usuario y decir cómo arrancar la app, el servidor y la escucha. MUST NOT editar el código por su cuenta ni ejecutar comandos de git.

#### Scenario: Proyecto limpio
- **WHEN** el usuario ejecuta `/pickprompt init` en un proyecto reconocido sin pickprompt
- **THEN** el proyecto queda con el paquete, la carga del overlay y `config.yaml`, y el usuario recibe los pasos siguientes con los comandos de su gestor

#### Scenario: Fallo de instalación
- **WHEN** la instalación o `init` fallan
- **THEN** la skill muestra el error y se detiene sin intentar ediciones manuales
