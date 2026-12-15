# code-architecture Specification

## Purpose
Que el código de `common`, `server` y `cli` mantenga una estructura legible y de cajas negras, y que las reglas que ninguna herramienta revisaba hoy se comprueben solas en cada ejecución de las pruebas.

## Requirements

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
Los puntos de entrada de los bundles de `ui` (cargador, panel, captura, markdown, pausa, selección y diálogos) MUST estar en `ui/src/entries/`, un archivo por bundle, y `tsup.config.ts` MUST referirse solo a esa carpeta. Los bundles MUST conservar su nombre de archivo generado y su peso: el cargador MUST NOT superar 1946 bytes gzip (nivel 9) y el panel 31808.

#### Scenario: Bundles generados
- **WHEN** se ejecuta `pnpm build`
- **THEN** `ui/dist/` contiene `overlay.js`, `app.js`, `capture.js`, `markdown.js`, `pause.js`, `selection.js` y `dialogs.js`

#### Scenario: Presupuestos de tamaño
- **WHEN** se mide el cargador y el panel con gzip nivel 9
- **THEN** el cargador pesa como máximo 1946 bytes y el panel como máximo 31808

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
