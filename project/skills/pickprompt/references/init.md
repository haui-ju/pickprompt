# Init

Instala pickprompt en una app web y la prepara. No ejecutes comandos de git. El código de la app, `.gitignore` y la carpeta `.pickprompt/` los cambia `pickprompt init`: no los edites a mano.

## 1. Confirmar antes de tocar nada

Este paso es obligatorio. Sin un "sí" explícito del usuario no se instala ni se cambia nada.

No adivines el framework ni el gestor. Si `npx --no-install pickprompt detect --json` responde desde la carpeta actual, úsalo. Si el paquete aún no está instalado, lee solo los `package.json` y los lockfiles (sin entrar en `node_modules`) y busca apps web: dependen de un framework o empaquetador de la tabla, o son una carpeta con `index.html`. Después de instalar, confirma con `detect` que la app es la que dijo el usuario.

| Proyecto | Qué hace `init` |
| --- | --- |
| Next, React Router, Remix, Qwik, Astro | Añade la línea antes de `</body>` en el layout o la raíz |
| Vite (también Laravel), webpack, Parcel, Create React App, Vue CLI, Angular, SolidStart | Añade la línea al final del archivo de entrada |
| Nuxt, SvelteKit, Gatsby | Usa el plugin o archivo de cliente, y lo crea si no existe |
| HTML plano | Añade un `<script>` que solo carga en `localhost`; la línea queda en el archivo publicado: díselo al usuario antes de confirmar |

Angular y HTML plano no admiten una condición propia: no pases `--env`.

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
| `¿Cuándo se carga el panel?` | `En desarrollo (la condición del framework)` | `Con otra variable` (pide `NOMBRE=valor`), `La línea la pongo yo` |
| `¿Autorizo los comandos de pickprompt para no pedirte permiso en cada respuesta?` | `Sí` | `No` |

Para saber si un puerto está libre (si imprime `ocupado`, prueba el siguiente):

```bash
node -e "const s=require('node:net').createServer();s.once('error',()=>console.log('ocupado'));s.listen(4300,'127.0.0.1',()=>{console.log('libre');s.close()})"
```

## 3. Instalar

El gestor es el de `packageManager` en `package.json` y, si falta, el del lockfile más cercano. Sin ninguno, npm.

| Gestor | Comando, desde la carpeta de la app |
| --- | --- |
| pnpm | `pnpm add -D github:haui-ju/pickprompt` |
| npm | `npm install -D github:haui-ju/pickprompt` |
| yarn | `yarn add -D pickprompt@github:haui-ju/pickprompt` |
| bun | `bun add -d github:haui-ju/pickprompt` y `bun pm trust pickprompt` |

El paquete se compila con pnpm al instalarse: con otro gestor, comprueba antes `pnpm --version` y, si no está, dilo y termina. Yarn con Plug'n'Play no está soportado.

Con pnpm lo normal es que falle con `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`: no compila paquetes de git sin permiso, y la clave que hay que permitir incluye el commit. El mensaje de error la muestra debajo de `onlyBuiltDependencies`. Copia esa clave entera y repite:

```bash
pnpm add -D "--allow-build=<clave>" github:haui-ju/pickprompt
```

Si `pnpm-workspace.yaml` conserva claves de `pickprompt` de commits anteriores, dilo en el resumen: ya no hacen falta.

Usa la clave solo si empieza por `pickprompt@` y apunta a `haui-ju/pickprompt`. Cualquier otro paquete que pida permiso se consulta con el usuario.

## 4. Preparar

Desde la carpeta de la app, que es donde `npx` encuentra el binario:

```bash
cd <raíz> && npx --no-install pickprompt init --port <puerto> --origin "<dirección>"
```

Repite `--origin` por cada dirección; con la opción recomendada no lo pases. Añade `--env NOMBRE=valor` si eligió otra variable (en Vite el nombre empieza por `VITE_`), o `--manual` si la línea la pone el usuario (enséñale la que imprime el comando).

Si la instalación o `init` fallan, muestra el error tal cual y termina. Cuando `init` no puede editar el código imprime la línea para añadirla a mano; enséñasela al usuario.

`init` crea en `.pickprompt/templates/` los tipos de pedido (`standard.md`, `ask.md`, `insert.md` y `common.md`) sin tocar los que ya existan. En una actualización, si el proyecto ya tenía `common.md` o `insert.md`, no recibirán las reglas nuevas de `question` y `position`: dilo en el resumen y ofrece borrarlos para que `init` los regenere.

## 5. Permisos

Solo si respondió `Sí`: añade estas reglas a `permissions.allow` de `<raíz>/.claude/settings.local.json`, donde `<raíz>` es la carpeta de la app (en un monorepo, la app y no la raíz del repo), porque la sesión se abre allí, sin quitar nada de lo que haya.

```json
[
  "Bash(npx --no-install pickprompt serve)",
  "Bash(npx --no-install pickprompt stats)",
  "Bash(npx --no-install pickprompt poll*)",
  "Bash(npx --no-install pickprompt reply*)",
  "Bash(npx --no-install pickprompt history*)",
  "Bash(npx --no-install pickprompt activity)"
]
```

## 6. Siguientes pasos

Resume qué archivos cambiaron y dile, con la ruta real:

1. En una terminal, en la raíz de la app: el script `dev` de la app
2. En una sesión de Claude Code abierta en la carpeta de la app: `/pickprompt live`

Si `init` imprimió `Abre la sesión de Claude Code en <ruta>`, la app está en un monorepo: díselo con esa ruta, porque desde la raíz del repo `npx --no-install pickprompt` no encuentra el binario.

Dile que `npx --no-install pickprompt check` comprueba la instalación y falla si el script del overlay aparece en un build de producción (también `--build <carpeta>`).

Si la app usa Vite con React, Vue, Solid o Preact, dile que puede tener la línea exacta de cada elemento añadiendo el plugin opcional en `vite.config`: `import pickprompt from 'pickprompt/vite'` y `plugins: [pickprompt(), …]`, antes del plugin del framework. Solo actúa en desarrollo. No lo añadas tú. No lo ofrezcas con renderizadores propios como react-three-fiber.

Añade que puede cambiar las reglas o crear un tipo con un `.md` en `.pickprompt/templates/`.
