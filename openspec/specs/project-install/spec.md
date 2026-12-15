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
`pickprompt init [carpeta]` MUST insertar en `app/layout.tsx` o `src/app/layout.tsx` una línea que cargue el overlay solo en desarrollo, con el puerto y la condición indicados, MUST escribir `config.yaml` con el puerto y los orígenes si no existe, y MUST ajustar `.gitignore`.

#### Scenario: Primer init
- **WHEN** se ejecuta `pickprompt init` en un proyecto Next con App Router
- **THEN** el layout contiene la línea dentro de `body`, existe `config.yaml` y el comando informa qué archivos cambió

#### Scenario: Condición propia
- **WHEN** se indica una variable de entorno y su valor
- **THEN** la línea carga el overlay solo con ese valor

#### Scenario: Init repetido
- **WHEN** se ejecuta `pickprompt init` por segunda vez
- **THEN** no se modifica ningún archivo y el comando lo dice

#### Scenario: Proyecto no compatible
- **WHEN** no existe un layout compatible o no tiene `body`
- **THEN** no se modifica el layout y el comando muestra la línea para añadirla a mano y termina con error

### Requirement: Instalación por prompt
El repositorio MUST incluir instrucciones que permitan a Claude instalar pickprompt cuando el usuario se lo pide con una frase que nombra el repositorio, sin que el usuario ejecute comandos ni edite archivos. Claude MUST confirmar la raíz del proyecto antes de instalar y MUST NOT ejecutar comandos de git que modifiquen el repositorio.

#### Scenario: Proyecto sin pickprompt
- **WHEN** el usuario pide en Claude Code, dentro de una app Next con pnpm, "Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo"
- **THEN** Claude confirma la raíz, deja la skill en `.claude/skills/`, el paquete instalado, la línea del overlay y `.pickprompt/` ignorado, y dice cómo arrancar con `pnpm dev` y `/pickprompt live`

#### Scenario: Proyecto no compatible
- **WHEN** el proyecto no es una app Next con pnpm
- **THEN** Claude explica el motivo y no cambia ningún archivo

### Requirement: Desinstalación
`pickprompt remove` MUST quitar la línea del overlay y las entradas de `.gitignore` que añadió, y MUST NOT borrar `config.yaml` ni otros archivos del usuario.

#### Scenario: Proyecto con pickprompt
- **WHEN** se ejecuta `pickprompt remove` tras un `init`
- **THEN** el layout y `.gitignore` quedan como antes

#### Scenario: Línea cambiada a mano
- **WHEN** la línea del overlay no es la que escribió `init`
- **THEN** no la toca y lo dice

### Requirement: Comprobar la instalación
`pickprompt check [carpeta]` MUST verificar que el paquete está en `package.json`, que el layout carga el overlay detrás de una condición de desarrollo y con el puerto de `config.yaml`, que la configuración es válida y que `.gitignore` ignora los archivos locales, e imprimir una línea por comprobación con su resultado. Si alguna falla MUST terminar con código 1.

#### Scenario: Proyecto bien instalado
- **WHEN** se ejecuta `check` tras un `init` correcto
- **THEN** todas las comprobaciones pasan y el código de salida es 0

#### Scenario: Línea sin condición
- **WHEN** el layout carga el overlay sin condición de desarrollo
- **THEN** falla esa comprobación y el código de salida es 1

#### Scenario: Puerto distinto
- **WHEN** el puerto de la línea del layout no es el de `config.yaml`
- **THEN** falla esa comprobación y dice cuál es cada puerto

#### Scenario: Sin instalar
- **WHEN** el proyecto no tiene pickprompt en `package.json`
- **THEN** falla esa comprobación y las demás se muestran igual

### Requirement: Ningún script en producción
`check` MUST fallar si encuentra la referencia al overlay en un build de producción, y MUST ignorar los builds de desarrollo.

#### Scenario: Build limpio
- **WHEN** el build de producción no contiene la referencia al overlay
- **THEN** la comprobación pasa

#### Scenario: Script en el build
- **WHEN** algún archivo del build de producción referencia `/overlay.js` del servidor local
- **THEN** la comprobación falla, nombra el archivo y el código de salida es 1

#### Scenario: Build de desarrollo
- **WHEN** `.next` no tiene `BUILD_ID`
- **THEN** no se considera un build de producción y no se revisa

#### Scenario: Sin build
- **WHEN** no existe ninguna carpeta de build
- **THEN** la comprobación pasa y dice que no había nada que revisar

#### Scenario: Carpeta indicada
- **WHEN** se indica `--build <carpeta>`
- **THEN** esa carpeta se revisa además de las conocidas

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
