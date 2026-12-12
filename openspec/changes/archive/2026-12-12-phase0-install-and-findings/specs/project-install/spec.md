# Spec Delta

## ADDED Requirements

### Requirement: Instalación por prompt
El repositorio MUST incluir instrucciones que permitan a Claude instalar pickprompt cuando el usuario se lo pide con una frase que nombra el repositorio, sin que el usuario ejecute comandos ni edite archivos. Claude MUST confirmar la raíz del proyecto antes de instalar y MUST NOT ejecutar comandos de git que modifiquen el repositorio.

#### Scenario: Proyecto sin pickprompt
- **WHEN** el usuario pide en Claude Code, dentro de una app Next con pnpm, "Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo"
- **THEN** Claude confirma la raíz, deja la skill en `.claude/skills/`, el paquete instalado, la línea del overlay y `.pickprompt/` ignorado, y dice cómo arrancar con `pnpm dev` y `/pickprompt live`

#### Scenario: Proyecto no compatible
- **WHEN** el proyecto no es una app Next con pnpm
- **THEN** Claude explica el motivo y no cambia ningún archivo
