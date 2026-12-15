# Init

Instala pickprompt en una app Next (App Router, pnpm) y la prepara. No ejecutes comandos de git. El layout, `.gitignore` y la carpeta `.pickprompt/` los cambia `pickprompt init`: no los edites a mano.

## 1. Confirmar antes de tocar nada

Este paso es obligatorio. Sin un "sí" explícito del usuario no se instala ni se cambia nada.

Busca apps Next a partir de la carpeta actual, sin entrar en `node_modules`: un `package.json` que dependa de `next` junto a `app/layout.tsx` o `src/app/layout.tsx`.

Si la app usa npm, yarn o bun (mira el lockfile), dilo y termina: por ahora solo se soporta pnpm.

Pregunta con `AskUserQuestion` (si no la tienes, con una tabla). La pregunta tiene que leerse de un vistazo: solo lo que el usuario puede decidir. Nada de listas de archivos, avisos ni explicaciones; lo que cambió se cuenta al terminar.

| Campo | Contenido |
| --- | --- |
| Pregunta | `¿Instalo pickprompt en este proyecto?` |
| Opción 1 | `Sí (Recomendado)`, con la ruta detectada como descripción |
| Opción 2 | `No`, con la descripción `No se cambia nada` |

Para indicar otra ruta, el usuario usa la opción libre del formulario. Si hay varias apps, haz una opción por app con su ruta, más `No`. Si no hay ninguna, pide la ruta.

Termina tu turno en la pregunta y espera. Pregunta siempre, aunque haya una sola app y el usuario haya dicho "este proyecto" o "instálalo": esta es su ocasión de frenar o corregir la carpeta.

| Respuesta | Qué hacer |
| --- | --- |
| Sí | Sigue con el paso 2 |
| Otra ruta | Úsala y vuelve a preguntar con ella |
| No, duda o no contesta | No continúes ni cambies nada |

## 2. Preguntar cómo instalarlo

Si ya estaba instalado (el `package.json` tiene `pickprompt` y el layout carga `overlay.js`), es una actualización: no preguntes nada de este paso ni del de permisos. Cierra `pickprompt serve` si está en marcha, sigue con la instalación y ejecuta `pickprompt init` sin opciones. Se conserva lo que ya estaba configurado.

Con `AskUserQuestion` (si no la tienes, con una tabla), las cuatro preguntas juntas. Sin respuesta a todas, no continúes. No leas archivos `.env`.

| Pregunta | Opción recomendada | Otras opciones |
| --- | --- | --- |
| `¿Desde qué dirección abres la app?` | `Cualquier puerto local` (`http://localhost:*` y `http://127.0.0.1:*`) | Una dirección concreta, que escribe el usuario |
| `¿En qué puerto corre pickprompt?` | `4300`, o el siguiente libre si está ocupado | Otro puerto |
| `¿Cuándo se carga el panel?` | `En desarrollo (NODE_ENV)` | `Con otra variable` (pide `NOMBRE=valor`), `La línea la pongo yo` |
| `¿Autorizo los comandos de pickprompt para no pedirte permiso en cada respuesta?` | `Sí` | `No` |

Para saber si un puerto está libre (si imprime `ocupado`, prueba el siguiente):

```bash
node -e "const s=require('node:net').createServer();s.once('error',()=>console.log('ocupado'));s.listen(4300,'127.0.0.1',()=>{console.log('libre');s.close()})"
```

## 3. Instalar

```bash
pnpm -C <raíz> add -D github:haui-ju/pickprompt
```

Lo normal es que falle con `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`: pnpm no compila paquetes de git sin permiso, y la clave que hay que permitir incluye el commit. El mensaje de error la muestra debajo de `onlyBuiltDependencies`. Copia esa clave entera y repite:

```bash
pnpm -C <raíz> add -D "--allow-build=<clave>" github:haui-ju/pickprompt
```

Si `pnpm-workspace.yaml` conserva claves de `pickprompt` de commits anteriores, dilo en el resumen: ya no hacen falta.

Usa la clave solo si empieza por `pickprompt@` y apunta a `haui-ju/pickprompt`. Cualquier otro paquete que pida permiso se consulta con el usuario.

## 4. Preparar

```bash
pnpm -C <raíz> exec pickprompt init --port <puerto> --origin "<dirección>"
```

Repite `--origin` por cada dirección; con la opción recomendada no lo pases. Añade `--env NOMBRE=valor` si eligió otra variable, o `--manual` si la línea la pone el usuario (enséñale la que imprime el comando).

Si la instalación o `init` fallan, muestra el error tal cual y termina. Cuando `init` no puede editar el layout imprime la línea para añadirla a mano; enséñasela al usuario.

`init` crea en `.pickprompt/templates/` los tipos de pedido (`standard.md`, `ask.md`, `insert.md` y `common.md`) sin tocar los que ya existan. En una actualización, si el proyecto ya tenía `common.md` o `insert.md`, no recibirán las reglas nuevas de `question` y `position`: dilo en el resumen y ofrece borrarlos para que `init` los regenere.

## 5. Permisos

Solo si respondió `Sí`: añade estas reglas a `permissions.allow` de `<raíz>/.claude/settings.local.json`, donde `<raíz>` es la carpeta de la app (en un monorepo, la app y no la raíz del repo), porque la sesión se abre allí, sin quitar nada de lo que haya.

```json
[
  "Bash(pnpm exec pickprompt serve)",
  "Bash(pnpm exec pickprompt stats)",
  "Bash(pnpm exec pickprompt poll*)",
  "Bash(pnpm exec pickprompt reply*)",
  "Bash(pnpm exec pickprompt history*)",
  "Bash(pnpm exec pickprompt activity)"
]
```

## 6. Siguientes pasos

Resume qué archivos cambiaron y dile, con la ruta real:

1. En una terminal, en la raíz de la app: `pnpm dev`
2. En una sesión de Claude Code abierta en la carpeta de la app: `/pickprompt live`

Si `init` imprimió `Abre la sesión de Claude Code en <ruta>`, la app está en un monorepo: díselo con esa ruta, porque desde la raíz del repo `pnpm exec pickprompt` no encuentra el binario.

Dile que `pnpm exec pickprompt check` comprueba la instalación y falla si el script del overlay aparece en un build de producción (también `--build <carpeta>`).

Añade que puede cambiar las reglas o crear un tipo con un `.md` en `.pickprompt/templates/`.
