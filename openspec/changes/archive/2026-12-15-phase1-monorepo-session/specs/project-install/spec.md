## ADDED Requirements

### Requirement: Aviso de sesión en monorepos
Cuando la app preparada por `pickprompt init` está dentro de un workspace (pnpm o `workspaces` en un `package.json` de una carpeta superior), el comando MUST indicar la carpeta, relativa a la raíz del workspace, donde abrir la sesión de Claude Code. Fuera de un workspace MUST NOT imprimir ese aviso.

#### Scenario: App dentro de un workspace pnpm
- **WHEN** se ejecuta `pickprompt init` en `apps/shell` y la raíz tiene `pnpm-workspace.yaml`
- **THEN** el comando imprime `Abre la sesión de Claude Code en apps/shell`

#### Scenario: App dentro de un workspace de package.json
- **WHEN** se ejecuta `pickprompt init` en una app cuyo workspace declara `workspaces` en su `package.json`
- **THEN** el comando imprime la ruta relativa de la app

#### Scenario: Proyecto sin workspace
- **WHEN** se ejecuta `pickprompt init` en una app que no está dentro de ningún workspace
- **THEN** el comando no imprime ningún aviso de sesión
