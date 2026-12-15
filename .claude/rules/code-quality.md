# Código limpio — reglas obligatorias

Aplican a todo el código de `project/`. Si una regla estorba, se avisa al usuario antes de saltársela; no se rompe en silencio.

## 1. Sin comentarios

- No hay comentarios en el código: ni `//`, ni `/* */`, ni código comentado, ni TODOs.
- El código se explica con nombres claros y funciones pequeñas.
- Únicas líneas permitidas: directivas de herramientas (`// @ts-expect-error`, `// oxlint-disable…`) y solo cuando no hay alternativa.
- La documentación va en `docs/` y en un JSDoc breve sobre la API pública de cada paquete, nunca en el cuerpo del código.
- Tampoco hay logs: `console.*` solo aparece en `cli/src/index.ts`, que es la raíz de composición del CLI. Los comandos reciben su salida por parámetro, sin valor por defecto.

## 2. Archivos `index.ts`

- Están permitidos, sin ser obligatorios.
- Cada paquete expone su API pública mediante subpaths en `exports` de `package.json`.
- Antes de crear un `index.ts` que solo re-exporta, valorar si aporta algo frente a importar el archivo que define el símbolo.

## 3. Organización

- Carpetas por responsabilidad, no archivos sueltos acumulados.
- Un símbolo principal por archivo, con el nombre del archivo igual al del símbolo (excepción: el `index.tsx` de una carpeta de componente, que es el componente). Símbolo principal es una función, clase, schema o componente; los tipos y las constantes en `MAYUSCULAS_CON_GUION_BAJO` no cuentan, así que un schema puede exportar su tipo derivado y sus límites. Un export que usan otros módulos con otro propósito, o un segundo schema, va en su archivo.
- Un export lo importa otro archivo; si solo se usa dentro del suyo, no se exporta. Cada subpath de `exports` tiene un consumidor.
- Límites entre paquetes: `common` no importa de otro paquete; `server` importa de `common` por subpath; `cli` de `common` y `server` por subpath; `ui` no importa de `server` ni de `cli`. Nadie importa por ruta relativa archivos de otro paquete.
- `project/common/` es la única carpeta compartida entre paquetes y solo admite lo que usan dos o más; dentro se agrupa por tema (`events/`, `protocol/`, `element-source/`).

### Estructura por carpetas

- No se acumulan archivos sueltos. Cuando en una carpeta hay archivos de temas distintos, cada tema va en su subcarpeta.
- Se agrupa desde que se crean los archivos, no después.
- La subcarpeta se nombra por lo que hace (`reader/`, `queue/`, `translators/`), nunca `utils/`, `helpers/` ni `misc/`.
- En la raíz de un módulo quedan solo sus entradas: en el servidor, el controlador y el servicio; en el panel, la función que usa el resto.
- Un contrato va junto a sus implementaciones: `translators/PositionTranslator.ts` con `translators/sourceMapTranslator.ts`.
- Cada componente del panel es una carpeta cuyo `index.tsx` es el componente, con su CSS al lado; un componente que solo usa su padre va dentro de la carpeta del padre. Lo que comparten los componentes va en `components/common/` o en `components-app/common/`, cada uno con un `index.ts`.
- No se repite el nombre del paquete dentro de él (`ui/src/global-store/`, no `ui/src/ui/`).
- `test/` repite las carpetas de `src/`.

### Panel: componentes y estado

- El estado compartido vive en `ui/src/global-store/`, con una carpeta por tema: un store de `zustand/vanilla` por archivo, sin slices ni contexto. El store guarda estado y solo las acciones que no hacen más que asignarlo; lo que mueve más de un store (enviar, responder, seleccionar) son funciones de un símbolo por archivo en su carpeta.
- Cada pieza de pantalla lee solo lo que usa con `useStore(store, selector)`; no se pasan datos a través de componentes que no los necesitan.
- Lo simple se escribe directo con `store.setState`. El estado no conoce las pantallas: `global-store` importa solo de `global-store` y de `lib`, y un gancho genérico que enlaza un store con un componente (`useStore`) vive en `lib/store`.
- Las piezas genéricas de `components/` reciben propiedades y no conocen el store ni los componentes de la aplicación. Los componentes propios de la aplicación (Dock, Composer, los diálogos…) viven en `ui/src/components-app/`.
- `App` solo monta el store y junta las piezas; no tiene lógica de negocio.
- El `index.tsx` de un componente importa su CSS y lo registra con `registerStyles` (`lib/styles`); no hay otra lista de hojas de estilo. El panel las adopta una vez, con las variables y la base primero, y los bundles bajo demanda solo añaden lo que el panel no tenía.
- Capas: `components` importa solo de `components` y `lib`; `global-store` de `global-store` y `lib`; `components-app` de `components-app`, `components`, `global-store` y `lib`.

### Panel: librerías y entradas

- Lo que no conoce la pantalla ni los stores y es una caja negra vive en `ui/src/lib/<nombre>/`, una carpeta por librería, con nombre en inglés.
- El `index.ts` (o `index.tsx`) de cada librería es su única salida y reexporta solo lo que se usa fuera de ella. Fuera de la librería se importa por su `index`, nunca un archivo interno; solo las pruebas de la propia librería (`ui/test/lib/<nombre>/`) importan sus archivos.
- Una librería solo importa de otras librerías y de paquetes, nunca de `components`, `components-app` ni de un store, y no forma ciclos con otra.
- Los puntos de entrada de los bundles viven juntos en `ui/src/entries/`, un archivo por bundle.

### Servidor: controlador y servicio

Como en NestJS, sin decoradores ni contenedor de dependencias. Cada módulo es una carpeta:

| Archivo | Qué hace | Qué no hace |
| --- | --- | --- |
| `<modulo>.controller.ts` | Registra las rutas, valida la entrada y traduce el resultado a códigos HTTP | Lógica de negocio |
| `<modulo>.service.ts` | Lógica de negocio; recibe sus dependencias por el constructor | Saber de HTTP o de Hono |

Estos dos nombres son la excepción a la regla del nombre de archivo. Un módulo sin lógica propia puede tener solo controlador.

## 4. Cero duplicación

- Dos bloques iguales se extraen a una sola función; tres usos de un literal, a una constante.
- Los esquemas, códigos de error y tipos se definen una vez y se importan.
- Tampoco se extrae por anticipado: se extrae al segundo uso real.

## 5. Utilidades y librerías son cajas negras

- Una utilidad recibe entradas y devuelve una salida; no lee `process`, el sistema de archivos, el reloj ni variables globales salvo que ese sea su único propósito y se inyecten como parámetros.
- API pequeña, tipada y estable; el resto del código no conoce sus detalles internos.
- No importa módulos de otras capas (una utilidad no importa el servidor ni el CLI).
- Se prueba aislada, sin levantar nada más.
- Una librería de terceros se esconde tras una función propia con nombre por lo que hace (`captureElement`, `readYaml`): quien la llama conoce la entrada y la salida, nunca la librería. Cambiar de librería toca un solo archivo.

## 6. Preferir librerías probadas antes que código propio

Antes de escribir una pieza de infraestructura (servidor HTTP, cola, validación, parseo, etc.):

1. Buscar una librería mantenida, con licencia compatible y sin dependencias pesadas.
2. Medir su peso y velocidad frente a escribirla; para el overlay y el loader mandan los presupuestos de tamaño.
3. Si es pesada, lenta, o no encaja con el problema, se escribe propia y se justifica en `design.md` del change (qué se evaluó y por qué se descartó).

Está evaluado y decidido:

| Pieza | Decisión | Motivo |
| --- | --- | --- |
| Servidor HTTP | Hono con `@hono/node-server` (en lugar de `node:http` a mano) | Ligero, rápido, sin dependencias, con helper de SSE |
| Cola de eventos | Propia, sobre `EventEmitter` o `mitt` si hace falta | Las colas de trabajos (BullMQ necesita Redis; `p-queue` y `fastq` controlan concurrencia de tareas) no modelan entrega con confirmación a un consumidor remoto |
| Validación | Zod | Un solo esquema compartido |
| Captura de elemento | `dom-to-image-more` tras `captureElement` (en lugar de `html-to-image`) | Medido en Chromium: ~10-20 % más rápida (18 vs 23 ms en un elemento chico, 1,4 vs 1,6 s en 150 filas) y la imagen sale bien; pesa 10,9 KB gzip frente a 5,5 KB, pero se descarga bajo demanda |
| Estado del panel | `zustand/vanilla` con un gancho propio (`useStore`) | `create()` exige `preact/compat`, medido en 4 KB más; el núcleo pesa menos de 1 KB |

## 7. Rendimiento

- Cero trabajo en reposo: sin polling, sin `MutationObserver` ni listeners globales hasta que se necesiten. Única excepción, autorizada: el cargador parchea `console` para guardar los últimos mensajes en un arreglo en memoria (F4.4).
- El loader pesa como máximo 1,9 KB gzip y el overlay se descarga bajo demanda.
- No se añade una dependencia al overlay sin medir su peso.
- Sin `await` en bucles cuando las operaciones son independientes.

## 8. Simplicidad

- Código directo: nada de helpers, wrappers ni capas que solo esconden una línea.
- Retornos tempranos en vez de `else` o ramas anidadas; máximo 2 niveles de anidamiento.
- Prohibidos los ternarios anidados.
- Preferir objetos de búsqueda a cadenas de `if / else if`.
- Funciones pequeñas con una sola responsabilidad.

## 9. TypeScript

- `strict` activado; prohibido `any` (usar `unknown` y acotar).
- Validar con Zod en los bordes (HTTP, archivos, argumentos de CLI); dentro del código se confía en los tipos.
- `import type` para símbolos que solo son tipos.
- Interfaces para formas de objetos; `type` para uniones y alias.

## 10. Pruebas

- Cada comportamiento de un spec tiene su prueba.
- Las pruebas verifican comportamiento observable, no detalles internos.
- Sin esperas fijas (`setTimeout`) cuando se puede esperar una condición.

## 11. Nombres e idioma

- Código, identificadores, archivos y carpetas en inglés.
- Mensajes para el usuario (CLI, overlay) en español.
- Nombres que dicen qué es o qué hace; sin abreviaturas crípticas.

## 12. Git

- El usuario maneja git. Claude no ejecuta commits, ramas ni push.

## 13. Qué comprueba cada herramienta

| Regla | Herramienta |
| --- | --- |
| `no-console`, límites entre paquetes, `no-nested-ternary`, `max-depth`, `any`, `import type` | `pnpm lint` (oxlint, `.oxlintrc.json`) |
| Sin comentarios, un símbolo principal por archivo, exports con consumidor, subpaths con consumidor | `pnpm test` (`project/architecture/`) |
| Importar una librería de `ui` solo por su `index`, capas de `ui` (`lib`, `components`, `global-store`, `components-app`), `index` mínimos, carpeta de librería o de componente con `index`, CSS de cada componente registrado | `pnpm test` (`project/architecture/`) |
| Ciclos entre librerías de `ui` y `console.*` en `ui/src` | `pnpm lint` (`import/no-cycle`, `no-console`) |
| Formato | `pnpm format:check` |
| Archivos agrupados por carpeta, controlador y servicio, cajas negras | Revisión a mano |

Las reglas de la prueba de arquitectura cubren `common`, `server`, `cli` y, de `ui`, `lib/`, `entries/`, `components/`, `components-app/` y `global-store/`, y comprueban que `ui/src/app` no exista.
