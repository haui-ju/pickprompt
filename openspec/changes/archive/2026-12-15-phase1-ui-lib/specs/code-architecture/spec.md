## MODIFIED Requirements

### Requirement: Sin comentarios en el código
El código fuente (`src`) de `common`, `server` y `cli`, y el de `ui/src/lib` y `ui/src/entries`, MUST NOT contener comentarios, salvo las directivas de herramientas (`@ts-expect-error`, `oxlint-disable`) y un JSDoc breve sobre un export de la API pública. Un comentario dentro del cuerpo de una función MUST NOT existir.

#### Scenario: Comentario de línea
- **WHEN** un archivo de esas carpetas contiene `// nota`
- **THEN** la prueba de arquitectura falla e indica el archivo, la línea y la regla

#### Scenario: JSDoc de un export
- **WHEN** un export de esas carpetas lleva un bloque `/** ... */` justo encima
- **THEN** la prueba de arquitectura pasa

#### Scenario: JSDoc dentro de una función
- **WHEN** un bloque `/** ... */` aparece dentro del cuerpo de una función
- **THEN** la prueba de arquitectura falla

#### Scenario: Directiva de herramienta
- **WHEN** un archivo contiene `// @ts-expect-error`
- **THEN** la prueba de arquitectura pasa

### Requirement: Un símbolo principal por archivo
Cada archivo de `src` de `common`, `server` y `cli`, y de `ui/src/lib` y `ui/src/entries`, MUST exportar como máximo un símbolo de valor principal (una función, clase o schema). MAY exportar además tipos y constantes en `MAYUSCULAS_CON_GUION_BAJO`. Quedan fuera de la regla `index.ts` y los archivos `*.controller.ts` y `*.service.ts`.

#### Scenario: Dos funciones en un archivo
- **WHEN** un archivo exporta dos funciones
- **THEN** la prueba de arquitectura falla e indica el archivo y los dos nombres

#### Scenario: Schema con su tipo y sus límites
- **WHEN** un archivo exporta un schema, su tipo derivado y constantes de límites
- **THEN** la prueba de arquitectura pasa

#### Scenario: Librería de ui con dos funciones en un archivo
- **WHEN** un archivo de `ui/src/lib` exporta dos funciones
- **THEN** la prueba de arquitectura falla e indica el archivo y los dos nombres

### Requirement: Exports mínimos
Todo export de valor o de tipo de `src` de `common`, `server` y `cli`, y de `ui/src/lib` y `ui/src/entries`, MUST ser importado por otro archivo (de `src` o de las pruebas). Todo subpath de `exports` de `common` y `server` MUST tener al menos un consumidor fuera de su propio archivo. Un `index.ts` de una librería de `ui` MUST reexportar solo lo que se importa fuera de ella.

#### Scenario: Export usado solo en su archivo
- **WHEN** un archivo exporta un símbolo que ningún otro archivo importa
- **THEN** la prueba de arquitectura falla e indica el archivo y el símbolo

#### Scenario: Subpath sin consumidor
- **WHEN** `exports` declara un subpath que nadie importa
- **THEN** la prueba de arquitectura falla e indica el subpath

#### Scenario: Index que reexporta de más
- **WHEN** el `index.ts` de una librería de `ui` reexporta un símbolo que nadie importa fuera de ella
- **THEN** la prueba de arquitectura falla e indica el `index.ts` y el símbolo

## ADDED Requirements

### Requirement: Librerías de ui con una sola salida
Cada carpeta `ui/src/lib/<nombre>/` MUST tener un `index.ts` (o `index.tsx`) que es su única salida. Un archivo fuera de la librería MUST importar de ella solo por su `index`, y nunca un archivo interno; las pruebas de la propia librería, en `ui/test/lib/<nombre>/`, MAY importar sus archivos internos. Una librería MUST NOT importar de `components`, `app`, `mount`, `dialogs` ni de ningún store, y MUST NOT formar ciclos con otra librería.

#### Scenario: Importar un archivo interno
- **WHEN** un archivo de `ui/src/app` importa `../lib/pick/startPick` en lugar de `../lib/pick`
- **THEN** la prueba de arquitectura falla e indica el archivo, el import y la regla

#### Scenario: Importar por el index
- **WHEN** un archivo de `ui/src/app` importa `../lib/pick`
- **THEN** la prueba de arquitectura pasa

#### Scenario: Librería que depende de la pantalla
- **WHEN** un archivo de `ui/src/lib` importa de `ui/src/components`
- **THEN** la prueba de arquitectura falla e indica el archivo y el import

#### Scenario: Ciclo entre librerías
- **WHEN** la librería `selection` importa de `pick` y `pick` importa de `selection`
- **THEN** `pnpm lint` falla con la regla `import/no-cycle`

### Requirement: Entradas de los bundles juntas
Los puntos de entrada de los bundles de `ui` (cargador, panel, captura, markdown, pausa, selección y diálogos) MUST estar en `ui/src/entries/`, un archivo por bundle, y `tsup.config.ts` MUST referirse solo a esa carpeta. Los bundles MUST conservar su nombre de archivo generado y su peso: el cargador MUST NOT superar 1946 bytes gzip (nivel 9) y el panel 31744.

#### Scenario: Bundles generados
- **WHEN** se ejecuta `pnpm build`
- **THEN** `ui/dist/` contiene `overlay.js`, `app.js`, `capture.js`, `markdown.js`, `pause.js`, `selection.js` y `dialogs.js`

#### Scenario: Presupuestos de tamaño
- **WHEN** se mide el cargador y el panel con gzip nivel 9
- **THEN** el cargador pesa como máximo 1946 bytes y el panel como máximo 31744
