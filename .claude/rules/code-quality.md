# Código limpio — reglas obligatorias

Aplican a todo el código de `project/`. Si una regla estorba, se avisa al usuario antes de saltársela; no se rompe en silencio.

## 1. Sin comentarios

- No hay comentarios en el código: ni `//`, ni `/* */`, ni código comentado, ni TODOs.
- El código se explica con nombres claros y funciones pequeñas.
- Únicas líneas permitidas: directivas de herramientas (`// @ts-expect-error`, `// oxlint-disable…`) y solo cuando no hay alternativa.
- La documentación va en `docs/` y en un JSDoc breve sobre la API pública de cada paquete, nunca en el cuerpo del código.

## 2. Archivos `index.ts`

- Están permitidos, sin ser obligatorios.
- Cada paquete expone su API pública mediante subpaths en `exports` de `package.json`.
- Antes de crear un `index.ts` que solo re-exporta, valorar si aporta algo frente a importar el archivo que define el símbolo.

## 3. Organización

- Carpetas por responsabilidad, no archivos sueltos acumulados.
- Un símbolo principal por archivo, con el nombre del archivo igual al del símbolo.
- `project/common/` es la única carpeta compartida entre paquetes y solo admite lo que usan dos o más; dentro se agrupa por tema (`events/`, `protocol/`, `element-source/`).

### Estructura por carpetas

- No se acumulan archivos sueltos. Cuando en una carpeta hay archivos de temas distintos, cada tema va en su subcarpeta.
- Se agrupa desde que se crean los archivos, no después.
- La subcarpeta se nombra por lo que hace (`reader/`, `queue/`, `translators/`), nunca `utils/`, `helpers/` ni `misc/`.
- En la raíz de un módulo quedan solo sus entradas: en el servidor, el controlador y el servicio; en el panel, la función que usa el resto.
- Un contrato va junto a sus implementaciones: `translators/PositionTranslator.ts` con `translators/sourceMapTranslator.ts`.
- Cada componente del panel es una carpeta con su código, su CSS y un `index.ts`. Lo que comparten los componentes va en `components/common/`.
- No se repite el nombre del paquete dentro de él (`ui/src/app/`, no `ui/src/ui/`).
- `test/` repite las carpetas de `src/`.

### Panel: componentes y estado

- El estado compartido vive en `ui/src/app/store/`: un store de `zustand/vanilla` por tema, en su archivo, sin slices ni contexto.
- Cada pieza de pantalla lee solo lo que usa con `useStore(store, selector)`; no se pasan datos a través de componentes que no los necesitan.
- Lo simple se escribe directo con `store.setState`; solo hay una acción cuando hace algo más que asignar.
- Las piezas genéricas de `components/` reciben propiedades y no conocen el store.
- `App` solo monta el store y junta las piezas; no tiene lógica de negocio.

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
