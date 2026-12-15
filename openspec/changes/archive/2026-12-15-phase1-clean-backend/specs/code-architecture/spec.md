## Purpose
Que el código de `common`, `server` y `cli` mantenga una estructura legible y de cajas negras, y que las reglas que ninguna herramienta revisaba hoy se comprueben solas en cada ejecución de las pruebas.

## ADDED Requirements

### Requirement: Sin comentarios en el código
El código fuente (`src`) de `common`, `server` y `cli` MUST NOT contener comentarios, salvo las directivas de herramientas (`@ts-expect-error`, `oxlint-disable`) y un JSDoc breve sobre un export de la API pública. Un comentario dentro del cuerpo de una función MUST NOT existir.

#### Scenario: Comentario de línea
- **WHEN** un archivo de `src` contiene `// nota`
- **THEN** la prueba de arquitectura falla e indica el archivo, la línea y la regla

#### Scenario: JSDoc de un export
- **WHEN** un export de `src` lleva un bloque `/** ... */` justo encima
- **THEN** la prueba de arquitectura pasa

#### Scenario: JSDoc dentro de una función
- **WHEN** un bloque `/** ... */` aparece dentro del cuerpo de una función
- **THEN** la prueba de arquitectura falla

#### Scenario: Directiva de herramienta
- **WHEN** un archivo contiene `// @ts-expect-error`
- **THEN** la prueba de arquitectura pasa

### Requirement: Sin logs en el código
El código fuente de `common`, `server` y `cli` MUST NOT llamar a `console`, salvo `cli/src/index.ts`, que es la raíz de composición del CLI. Los comandos que escriben salida para el usuario MUST recibirla por parámetro, sin valor por defecto.

#### Scenario: Log en un servicio
- **WHEN** un archivo de `server/src` llama a `console.log`
- **THEN** `pnpm lint` falla con la regla `no-console`

#### Scenario: Salida del CLI
- **WHEN** el usuario ejecuta un comando del CLI
- **THEN** los mensajes y los códigos de salida son los mismos que antes del change

#### Scenario: Comando sin salida inyectada
- **WHEN** una prueba ejecuta un comando pasándole su propia función de salida
- **THEN** el comando escribe solo en esa función y no en la consola

### Requirement: Un símbolo principal por archivo
Cada archivo de `src` de `common`, `server` y `cli` MUST exportar como máximo un símbolo de valor principal (una función, clase o schema). MAY exportar además tipos y constantes en `MAYUSCULAS_CON_GUION_BAJO`. Quedan fuera de la regla `index.ts` y los archivos `*.controller.ts` y `*.service.ts`.

#### Scenario: Dos funciones en un archivo
- **WHEN** un archivo exporta dos funciones
- **THEN** la prueba de arquitectura falla e indica el archivo y los dos nombres

#### Scenario: Schema con su tipo y sus límites
- **WHEN** un archivo exporta un schema, su tipo derivado y constantes de límites
- **THEN** la prueba de arquitectura pasa

### Requirement: Exports mínimos
Todo export de valor o de tipo de `src` MUST ser importado por otro archivo (de `src` o de las pruebas). Todo subpath de `exports` de `common` y `server` MUST tener al menos un consumidor fuera de su propio archivo.

#### Scenario: Export usado solo en su archivo
- **WHEN** un archivo exporta un símbolo que ningún otro archivo importa
- **THEN** la prueba de arquitectura falla e indica el archivo y el símbolo

#### Scenario: Subpath sin consumidor
- **WHEN** `exports` declara un subpath que nadie importa
- **THEN** la prueba de arquitectura falla e indica el subpath

### Requirement: Límites entre paquetes
`common` MUST NOT importar de otro paquete del proyecto. `server` MUST importar de `common` solo por subpath. `cli` MUST importar de `common` y `server` solo por subpath. `ui` MUST NOT importar de `server` ni de `cli`. Ningún paquete MUST importar por ruta relativa archivos de otro paquete.

#### Scenario: Importar server desde ui
- **WHEN** un archivo de `ui/src` importa `@pickprompt/server/...`
- **THEN** `pnpm lint` falla con la regla `no-restricted-imports`

#### Scenario: Ruta relativa a otro paquete
- **WHEN** un archivo de `cli/src` importa `../../server/src/...`
- **THEN** `pnpm lint` falla con la regla `no-restricted-imports`

### Requirement: Las reglas se comprueban con las pruebas
La prueba de arquitectura MUST ejecutarse con `pnpm test` en la raíz de `project/` y MUST completarse en menos de 5 segundos. Cada fallo MUST indicar la regla, el archivo y, cuando exista, la línea.

#### Scenario: Ejecución completa
- **WHEN** se ejecuta `pnpm test`
- **THEN** la prueba de arquitectura se ejecuta con el resto y reporta cada incumplimiento con regla y archivo
