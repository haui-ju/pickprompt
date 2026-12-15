## MODIFIED Requirements

### Requirement: Sin comentarios en el código
El código fuente (`src`) de `common`, `server` y `cli`, y el de `ui/src/lib`, `ui/src/entries`, `ui/src/components` y `ui/src/components-app`, MUST NOT contener comentarios, salvo las directivas de herramientas (`@ts-expect-error`, `oxlint-disable`) y un JSDoc breve sobre un export de la API pública. Un comentario dentro del cuerpo de una función MUST NOT existir.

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
Cada archivo de `src` de `common`, `server` y `cli`, y de `ui/src/lib`, `ui/src/entries`, `ui/src/components` y `ui/src/components-app`, MUST exportar como máximo un símbolo de valor principal (función, clase, schema o componente). MAY exportar además tipos y constantes en `MAYUSCULAS_CON_GUION_BAJO`. Quedan fuera `index.ts` y los archivos `*.controller.ts` y `*.service.ts`.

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

### Requirement: Exports mínimos
Todo export de valor o de tipo de `src` de `common`, `server` y `cli`, y de `ui/src/lib`, `ui/src/entries`, `ui/src/components` y `ui/src/components-app`, MUST ser importado por otro archivo (de `src` o de las pruebas). Todo subpath de `exports` de `common` y `server` MUST tener al menos un consumidor fuera de su propio archivo. Un `index.ts` de una librería de `ui` MUST reexportar solo lo que se importa fuera de ella.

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

## ADDED Requirements

### Requirement: Capas de ui
Un archivo de `ui/src/lib` MUST importar solo de `ui/src/lib` y de paquetes. Un archivo de `ui/src/components` MUST importar solo de `ui/src/components`, `ui/src/lib` y paquetes. Un archivo de `ui/src/components-app` MUST importar solo de `ui/src/components-app`, `ui/src/components`, `ui/src/lib`, paquetes y, mientras el store no se reorganice, de `ui/src/app/store`.

#### Scenario: Componente genérico que importa un componente de la aplicación
- **WHEN** un archivo de `ui/src/components` importa de `ui/src/components-app`
- **THEN** la prueba de arquitectura falla e indica el archivo y el import

#### Scenario: Componente de la aplicación que importa un genérico
- **WHEN** un archivo de `ui/src/components-app` importa `../components/Button`
- **THEN** la prueba de arquitectura pasa

#### Scenario: Componente genérico que importa un store
- **WHEN** un archivo de `ui/src/components` importa de `ui/src/app/store`
- **THEN** la prueba de arquitectura falla e indica el archivo y el import

### Requirement: Componentes como carpeta con index.tsx
Cada carpeta de primer nivel de `ui/src/components` y `ui/src/components-app` MUST tener un `index.tsx` que es el componente (`components/common`, que solo contiene piezas compartidas, MUST tener un `index.ts`). Una carpeta de componente que contiene un archivo `.css` MUST llamar a `registerStyles` con él en su `index.tsx`, y MUST NOT existir otra lista de hojas de estilo del panel fuera de los componentes.

#### Scenario: Carpeta sin index
- **WHEN** una carpeta de primer nivel de `ui/src/components-app` no tiene `index.tsx`
- **THEN** la prueba de arquitectura falla e indica la carpeta

#### Scenario: CSS sin registrar
- **WHEN** una carpeta de componente tiene `Dock.css` y su `index.tsx` no llama a `registerStyles`
- **THEN** la prueba de arquitectura falla e indica la carpeta y el archivo `.css`

#### Scenario: Componente listo para usar
- **WHEN** un archivo importa un componente por su carpeta
- **THEN** no necesita importar su CSS aparte: el componente ya lo ha registrado
