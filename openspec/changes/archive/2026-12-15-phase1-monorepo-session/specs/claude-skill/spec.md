## ADDED Requirements

### Requirement: Sesión abierta en la app de un monorepo
Los subcomandos `live`, `stop`, `history` y `remove` MUST comprobar primero que la carpeta actual contiene `.pickprompt/`. Si no la contiene, MUST buscarla hacia abajo, decir en qué carpeta está y pedir al usuario que abra la sesión allí, sin ejecutar ningún comando de pickprompt. Con varias apps, MUST listarlas. `init` MUST escribir las reglas de permiso en el `.claude/settings.local.json` de la app y cerrar indicando la carpeta donde abrir la sesión.

#### Scenario: Sesión en la raíz del monorepo
- **WHEN** el usuario ejecuta `/pickprompt live` desde la raíz del repo y `.pickprompt/` está en `apps/shell`
- **THEN** la skill dice que abra la sesión en `apps/shell` y no ejecuta `pnpm exec pickprompt`

#### Scenario: Varias apps con pickprompt
- **WHEN** hay `.pickprompt/` en más de una app bajo la carpeta actual
- **THEN** la skill lista las rutas y pide elegir en cuál abrir la sesión

#### Scenario: Sesión en la app
- **WHEN** la carpeta actual contiene `.pickprompt/`
- **THEN** el subcomando continúa sin cambios

#### Scenario: Permisos de init
- **WHEN** el usuario autoriza los permisos durante `init` en un monorepo
- **THEN** las reglas quedan en `<app>/.claude/settings.local.json`
