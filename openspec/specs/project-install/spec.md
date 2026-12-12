# project-install Specification

## Purpose
Instalación de pickprompt en un proyecto desde GitHub y preparación automática del proyecto para usarlo solo en desarrollo.

## Requirements

### Requirement: Instalación desde GitHub
El repositorio MUST poder instalarse como dependencia de desarrollo con pnpm desde GitHub, y tras instalar MUST quedar disponible el comando `pickprompt` con el overlay que sirve el servidor.

#### Scenario: Instalación en un proyecto vacío
- **WHEN** se ejecuta `pnpm add -D --allow-build=pickprompt github:haui-ju/pickprompt` en un proyecto
- **THEN** `pnpm exec pickprompt serve` arranca y `/overlay.js` entrega el overlay

### Requirement: Inicialización del proyecto
`pickprompt init [carpeta]` MUST actuar sobre la carpeta indicada, o la actual si no se indica, e insertar en `app/layout.tsx` o `src/app/layout.tsx` una línea fija que cargue el overlay solo en desarrollo, y MUST añadir `.pickprompt/` a `.gitignore`.

#### Scenario: Primer init
- **WHEN** se ejecuta `pickprompt init` en un proyecto Next con App Router
- **THEN** el layout contiene la línea dentro de `body`, `.gitignore` contiene `.pickprompt/` y el comando informa qué archivos cambió

#### Scenario: Init repetido
- **WHEN** se ejecuta `pickprompt init` por segunda vez
- **THEN** no se modifica ningún archivo y el comando lo dice

#### Scenario: Proyecto no compatible
- **WHEN** no existe un layout compatible o no tiene `body`
- **THEN** no se modifica ningún archivo y el comando muestra la línea para añadirla a mano y termina con error

### Requirement: Instalación por prompt
El repositorio MUST incluir instrucciones que permitan a Claude instalar pickprompt cuando el usuario se lo pide con una frase que nombra el repositorio, sin que el usuario ejecute comandos ni edite archivos. Claude MUST confirmar la raíz del proyecto antes de instalar y MUST NOT ejecutar comandos de git que modifiquen el repositorio.

#### Scenario: Proyecto sin pickprompt
- **WHEN** el usuario pide en Claude Code, dentro de una app Next con pnpm, "Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo"
- **THEN** Claude confirma la raíz, deja la skill en `.claude/skills/`, el paquete instalado, la línea del overlay y `.pickprompt/` ignorado, y dice cómo arrancar con `pnpm dev` y `/pickprompt live`

#### Scenario: Proyecto no compatible
- **WHEN** el proyecto no es una app Next con pnpm
- **THEN** Claude explica el motivo y no cambia ningún archivo
