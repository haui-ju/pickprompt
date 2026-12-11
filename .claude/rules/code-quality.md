# Código limpio — reglas obligatorias

Aplican a todo el código de `project/`. Si una regla estorba, se avisa al usuario antes de saltársela; no se rompe en silencio.

## 1. Sin comentarios

- No hay comentarios en el código: ni `//`, ni `/* */`, ni código comentado, ni TODOs.
- El código se explica con nombres claros y funciones pequeñas.
- Únicas líneas permitidas: directivas de herramientas (`// @ts-expect-error`, `// eslint-disable…`) y solo cuando no hay alternativa.
- La documentación va en `docs/` y en un JSDoc breve sobre la API pública de cada paquete, nunca en el cuerpo del código.

## 2. Sin barrels

- Prohibidos los `index.ts` que solo re-exportan.
- Se importa desde el archivo que define el símbolo.
- Cada paquete expone su API pública mediante subpaths en `exports` de `package.json`, no con un barril único.
- Un `index.ts` solo existe si tiene código propio (por ejemplo, el punto de entrada de un binario).

## 3. Organización

- Carpetas por responsabilidad (`routes/`, `queue/`, `session/`, `commands/`…), no archivos sueltos acumulados.
- Un símbolo principal por archivo, con el nombre del archivo igual al del símbolo.
- Los tests viven junto a lo que prueban o en `test/` con la misma estructura de carpetas.
- No se crean carpetas `utils/` ni `helpers/` genéricas: cada utilidad va en la carpeta de su responsabilidad.

## 4. Cero duplicación

- Dos bloques iguales se extraen a una sola función; tres usos de un literal, a una constante.
- Los esquemas, códigos de error y tipos se definen una vez y se importan.
- Tampoco se extrae por anticipado: se extrae al segundo uso real.

## 5. Utilidades y librerías son cajas negras

- Una utilidad recibe entradas y devuelve una salida; no lee `process`, el sistema de archivos, el reloj ni variables globales salvo que ese sea su único propósito y se inyecten como parámetros.
- API pequeña, tipada y estable; el resto del código no conoce sus detalles internos.
- No importa módulos de otras capas (una utilidad no importa el servidor ni el CLI).
- Se prueba aislada, sin levantar nada más.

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

## 7. Rendimiento

- Cero trabajo en reposo: sin polling, sin `MutationObserver` ni listeners globales hasta que se necesiten.
- El loader pesa menos de 1 KB gzip y el overlay se descarga bajo demanda.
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
