## MODIFIED Requirements

### Requirement: Sin comentarios en el código
El código fuente (`src`) de `common`, `server` y `cli`, y el de `ui/src/lib`, `ui/src/entries`, `ui/src/components`, `ui/src/components-app` y `ui/src/global-store`, MUST NOT contener comentarios, salvo las directivas de herramientas (`@ts-expect-error`, `oxlint-disable`) y un JSDoc breve sobre un export de la API pública. Un comentario dentro del cuerpo de una función MUST NOT existir.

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
Cada archivo de `src` de `common`, `server` y `cli`, y de `ui/src/lib`, `ui/src/entries`, `ui/src/components`, `ui/src/components-app` y `ui/src/global-store`, MUST exportar como máximo un símbolo de valor principal (función, clase, schema, componente o store). MAY exportar además tipos y constantes en `MAYUSCULAS_CON_GUION_BAJO`. Quedan fuera `index.ts` y los archivos `*.controller.ts` y `*.service.ts`.

#### Scenario: Dos funciones en un archivo
- **WHEN** un archivo exporta dos funciones
- **THEN** la prueba de arquitectura falla e indica el archivo y los dos nombres

#### Scenario: Schema con su tipo y sus límites
- **WHEN** un archivo exporta un schema, su tipo derivado y constantes de límites
- **THEN** la prueba de arquitectura pasa

#### Scenario: Librería de ui con dos funciones en un archivo
- **WHEN** un archivo de `ui/src/lib` exporta dos funciones
- **THEN** la prueba de arquitectura falla e indica el archivo y los dos nombres

#### Scenario: El index.tsx de un componente
- **WHEN** un `index.tsx` exporta un componente, su tipo de propiedades y constantes
- **THEN** la prueba de arquitectura pasa

#### Scenario: Dos componentes en un archivo
- **WHEN** un archivo de `ui/src/components-app` exporta dos componentes
- **THEN** la prueba de arquitectura falla e indica el archivo y los dos nombres

#### Scenario: Un store y una función en un archivo
- **WHEN** un archivo de `ui/src/global-store` exporta un store y una función
- **THEN** la prueba de arquitectura falla e indica el archivo y los dos nombres

### Requirement: Exports mínimos
Todo export de valor o de tipo de `src` de `common`, `server` y `cli`, y de `ui/src/lib`, `ui/src/entries`, `ui/src/components`, `ui/src/components-app` y `ui/src/global-store`, MUST ser importado por otro archivo (de `src` o de las pruebas). Todo subpath de `exports` de `common` y `server` MUST tener al menos un consumidor fuera de su propio archivo. Un `index.ts` de una librería de `ui` MUST reexportar solo lo que se importa fuera de ella.

#### Scenario: Export usado solo en su archivo
- **WHEN** un archivo exporta un símbolo que ningún otro archivo importa
- **THEN** la prueba de arquitectura falla e indica el archivo y el símbolo

#### Scenario: Subpath sin consumidor
- **WHEN** `exports` declara un subpath que nadie importa
- **THEN** la prueba de arquitectura falla e indica el subpath

#### Scenario: Index que reexporta de más
- **WHEN** el `index.ts` de una librería de `ui` reexporta un símbolo que nadie importa fuera de ella
- **THEN** la prueba de arquitectura falla e indica el `index.ts` y el símbolo

#### Scenario: Tipo de propiedades sin uso
- **WHEN** un componente exporta el tipo de sus propiedades y ningún otro archivo lo importa
- **THEN** la prueba de arquitectura falla e indica el archivo y el tipo

### Requirement: Capas de ui
Un archivo de `ui/src/lib` MUST importar solo de `ui/src/lib` y de paquetes. Uno de `ui/src/components`, solo de `ui/src/components` y `ui/src/lib`. Uno de `ui/src/global-store`, solo de `ui/src/global-store` y `ui/src/lib`. Uno de `ui/src/components-app`, de `ui/src/components-app`, `ui/src/components`, `ui/src/global-store` y `ui/src/lib`. Todos pueden importar paquetes.

#### Scenario: Componente genérico que importa un componente de la aplicación
- **WHEN** un archivo de `ui/src/components` importa de `ui/src/components-app`
- **THEN** la prueba de arquitectura falla e indica el archivo y el import

#### Scenario: Componente de la aplicación que importa un genérico
- **WHEN** un archivo de `ui/src/components-app` importa `../components/Button`
- **THEN** la prueba de arquitectura pasa

#### Scenario: Componente genérico que importa un store
- **WHEN** un archivo de `ui/src/components` importa de `ui/src/global-store`
- **THEN** la prueba de arquitectura falla e indica el archivo y el import

#### Scenario: Estado global que importa una pantalla
- **WHEN** un archivo de `ui/src/global-store` importa de `ui/src/components-app`
- **THEN** la prueba de arquitectura falla e indica el archivo y el import

#### Scenario: Componente de la aplicación que lee el estado global
- **WHEN** un archivo de `ui/src/components-app` importa de `ui/src/global-store`
- **THEN** la prueba de arquitectura pasa

### Requirement: Entradas de los bundles juntas
Los puntos de entrada de los bundles de `ui` (cargador, panel, captura, markdown, pausa, selección y diálogos) MUST estar en `ui/src/entries/`, un archivo por bundle, y `tsup.config.ts` MUST referirse solo a esa carpeta. Los bundles MUST conservar su nombre de archivo generado y su peso: el cargador MUST NOT superar 1946 bytes gzip (nivel 9) y el panel 31808.

#### Scenario: Bundles generados
- **WHEN** se ejecuta `pnpm build`
- **THEN** `ui/dist/` contiene `overlay.js`, `app.js`, `capture.js`, `markdown.js`, `pause.js`, `selection.js` y `dialogs.js`

#### Scenario: Presupuestos de tamaño
- **WHEN** se mide el cargador y el panel con gzip nivel 9
- **THEN** el cargador pesa como máximo 1946 bytes y el panel como máximo 31808

## ADDED Requirements

### Requirement: Estado global en global-store
El estado global del panel MUST vivir en `ui/src/global-store/`, con una carpeta por tema y un store de `zustand` por archivo. La carpeta `ui/src/app` MUST NOT existir. Un gancho genérico que enlaza un store con un componente MUST vivir en `ui/src/lib`, no en `global-store`.

#### Scenario: Carpeta app
- **WHEN** existe la carpeta `ui/src/app`
- **THEN** la prueba de arquitectura falla e indica la carpeta

#### Scenario: Dos stores en un archivo
- **WHEN** un archivo de `ui/src/global-store` exporta dos stores
- **THEN** la prueba de arquitectura falla e indica el archivo y los dos nombres

#### Scenario: Estado reiniciable
- **WHEN** el panel inicia una sesión nueva
- **THEN** todos los stores vuelven a su estado inicial, incluidos los de pedidos, compositor y resultado
