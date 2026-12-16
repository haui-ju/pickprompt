## ADDED Requirements

### Requirement: Detección del proyecto
`pickprompt detect [carpeta]` MUST decir, para la carpeta y para cada app de su workspace, el framework reconocido, el archivo que cambiaría y el gestor de paquetes, sin modificar nada. MUST reconocer los destinos de F5.8 y, ante dos que coinciden, MUST elegir el más específico. Con `--json` MUST devolver lo mismo en un formato que la skill pueda leer.

#### Scenario: Meta-framework sobre Vite
- **WHEN** una app depende de `@sveltejs/kit` y de `vite`
- **THEN** se reconoce como SvelteKit

#### Scenario: Turborepo con varias apps
- **WHEN** se ejecuta `detect` en la raíz de un Turborepo con una app Next y una Vite
- **THEN** lista las dos con su carpeta, framework y archivo

#### Scenario: Nx sin package.json por app
- **WHEN** las apps de un workspace Nx solo tienen `project.json`
- **THEN** se listan igual y se toman las dependencias de la raíz

#### Scenario: Proyecto desconocido
- **WHEN** ningún destino coincide
- **THEN** dice que no lo reconoce y muestra la línea para añadirla a mano

### Requirement: Gestor de paquetes
El gestor MUST salir del campo `packageManager` y, si falta, del lockfile, buscando desde la app hacia la raíz. Sin ninguno MUST asumir npm. La instalación MUST usar los comandos de ese gestor.

#### Scenario: Monorepo con yarn
- **WHEN** la raíz tiene `yarn.lock` y la app no tiene lockfile
- **THEN** el gestor es yarn

#### Scenario: packageManager manda
- **WHEN** `package.json` declara `pnpm` y además hay un `package-lock.json`
- **THEN** el gestor es pnpm

### Requirement: Nada del overlay en el build de producción
Para cada destino con build, la carga que escribe `init` MUST desaparecer del build de producción, y `check` MUST revisar la carpeta de build de ese framework. En HTML plano, sin build, la carga MUST activarse solo cuando la página se abre en `localhost` o `127.0.0.1`, y `init` MUST avisar de que la línea queda en el archivo.

#### Scenario: Build de un destino
- **WHEN** se construye para producción una app preparada con `init`
- **THEN** ningún archivo del build referencia `overlay.js` y `check` pasa

#### Scenario: HTML plano publicado
- **WHEN** una página HTML preparada se abre desde un dominio que no es local
- **THEN** no se pide `overlay.js`

## MODIFIED Requirements

### Requirement: Inicialización del proyecto
`pickprompt init [carpeta]` MUST cargar el overlay solo en desarrollo en el archivo que corresponde al framework detectado, con el puerto y la condición indicados, MUST escribir `config.yaml` con el puerto y los orígenes si no existe, y MUST ajustar `.gitignore`. La condición por defecto MUST ser la propia del framework.

#### Scenario: Primer init
- **WHEN** se ejecuta `pickprompt init` en un proyecto Next con App Router
- **THEN** el layout contiene la línea dentro de `body`, existe `config.yaml` y el comando informa qué archivos cambió

#### Scenario: App Vite
- **WHEN** se ejecuta `init` en una app Vite
- **THEN** su archivo de entrada carga el overlay bajo `import.meta.env.DEV`

#### Scenario: Destino que necesita un archivo propio
- **WHEN** se ejecuta `init` en una app Nuxt
- **THEN** se crea un plugin de cliente que carga el overlay solo en desarrollo

#### Scenario: Varias apps
- **WHEN** se ejecuta `init` en la raíz de un monorepo sin indicar la app
- **THEN** no modifica nada y lista las apps para elegir

#### Scenario: Condición propia
- **WHEN** se indica una variable de entorno y su valor
- **THEN** la línea carga el overlay solo con ese valor

#### Scenario: Init repetido
- **WHEN** se ejecuta `pickprompt init` por segunda vez
- **THEN** no se modifica ningún archivo y el comando lo dice

#### Scenario: Proyecto no compatible
- **WHEN** no se reconoce el proyecto o falta el archivo donde insertar
- **THEN** no se modifica el código y el comando muestra la línea para añadirla a mano y termina con error

### Requirement: Instalación por prompt
El repositorio MUST incluir instrucciones que permitan a Claude instalar pickprompt cuando el usuario se lo pide con una frase que nombra el repositorio, sin que el usuario ejecute comandos ni edite archivos. Claude MUST confirmar la app antes de instalar y MUST NOT ejecutar comandos de git que modifiquen el repositorio.

#### Scenario: Proyecto sin pickprompt
- **WHEN** el usuario pide en Claude Code, dentro de un proyecto reconocido, "Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo"
- **THEN** Claude confirma la app, deja la skill en `.claude/skills/`, el paquete instalado con el gestor del proyecto, la carga del overlay y `.pickprompt/` ignorado, y dice cómo arrancar

#### Scenario: Proyecto no compatible
- **WHEN** `detect` no reconoce el proyecto
- **THEN** Claude explica el motivo, muestra la línea para añadirla a mano y no edita el código

### Requirement: Desinstalación
`pickprompt remove` MUST quitar lo que `init` escribió (la línea o el archivo creado) y las entradas de `.gitignore` que añadió, y MUST NOT borrar `config.yaml` ni otros archivos del usuario.

#### Scenario: Proyecto con pickprompt
- **WHEN** se ejecuta `pickprompt remove` tras un `init`
- **THEN** el código y `.gitignore` quedan como antes

#### Scenario: Línea cambiada a mano
- **WHEN** la línea o el archivo no son los que escribió `init`
- **THEN** no los toca y lo dice

#### Scenario: Instalación anterior
- **WHEN** el proyecto Next se preparó con una versión anterior
- **THEN** `remove` y `check` reconocen su línea

### Requirement: Comprobar la instalación
`pickprompt check [carpeta]` MUST verificar que el paquete está en `package.json`, que el archivo del framework carga el overlay detrás de una condición de desarrollo y con el puerto de `config.yaml`, que la configuración es válida y que `.gitignore` ignora los archivos locales, e imprimir una línea por comprobación con su resultado. Si alguna falla MUST terminar con código 1.

#### Scenario: Proyecto bien instalado
- **WHEN** se ejecuta `check` tras un `init` correcto
- **THEN** todas las comprobaciones pasan y el código de salida es 0

#### Scenario: Línea sin condición
- **WHEN** el layout carga el overlay sin condición de desarrollo
- **THEN** falla esa comprobación y el código de salida es 1

#### Scenario: Puerto distinto
- **WHEN** el puerto de la carga del overlay no es el de `config.yaml`
- **THEN** falla esa comprobación y dice cuál es cada puerto

#### Scenario: Sin instalar
- **WHEN** el proyecto no tiene pickprompt en `package.json`
- **THEN** falla esa comprobación y las demás se muestran igual
