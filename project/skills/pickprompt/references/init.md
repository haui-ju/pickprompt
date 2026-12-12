# Init

Instala pickprompt en una app Next (App Router, pnpm) y la prepara. No ejecutes comandos de git ni edites archivos a mano: el layout y `.gitignore` los cambia `pickprompt init`, que escribe siempre la misma línea.

## 1. Confirmar antes de tocar nada

Este paso es obligatorio. Sin un "sí" explícito del usuario no se instala ni se cambia nada.

Busca apps Next a partir de la carpeta actual, sin entrar en `node_modules`: un `package.json` que dependa de `next` junto a `app/layout.tsx` o `src/app/layout.tsx`.

Si la app usa npm, yarn o bun (mira el lockfile), dilo y termina: por ahora solo se soporta pnpm.

Pregunta con `AskUserQuestion` (si no la tienes, con una tabla) mostrando lo que vas a hacer:

| Dato | Qué mostrar |
| --- | --- |
| Raíz del proyecto | La detectada; si hay varias, todas; si no hay ninguna, pide la ruta |
| Archivos que cambiarán | El layout, `.gitignore`, `package.json`, el lockfile y `pnpm-workspace.yaml` |
| Qué se instala | `pickprompt` desde `github:haui-ju/pickprompt`, permitiendo su script de compilación |

Termina tu turno en la pregunta y espera. Pregunta siempre, aunque haya una sola app y el usuario haya dicho "este proyecto" o "instálalo": pedir la instalación no es confirmar estos datos, y esta es su ocasión de frenarla.

| Respuesta | Qué hacer |
| --- | --- |
| Confirma | Sigue con el paso 2 |
| Corrige la ruta | Vuelve a mostrar los datos y pregunta otra vez |
| No, duda o no contesta | No continúes ni cambies nada |

## 2. Instalar

```bash
pnpm -C <raíz> add -D github:haui-ju/pickprompt
```

Lo normal es que falle con `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`: pnpm no compila paquetes de git sin permiso, y la clave que hay que permitir incluye el commit. El mensaje de error la muestra debajo de `onlyBuiltDependencies`. Copia esa clave entera y repite:

```bash
pnpm -C <raíz> add -D "--allow-build=<clave>" github:haui-ju/pickprompt
```

Si `pnpm-workspace.yaml` conserva claves de `pickprompt` de commits anteriores, dilo en el resumen: ya no hacen falta.

Usa la clave solo si empieza por `pickprompt@` y apunta a `haui-ju/pickprompt`. Cualquier otro paquete que pida permiso se consulta con el usuario.

## 3. Preparar

```bash
pnpm -C <raíz> exec pickprompt init
```

Si la instalación o `init` fallan, muestra el error tal cual y termina. Cuando `init` no puede editar el layout imprime la línea para añadirla a mano; enséñasela al usuario.

## 4. Siguientes pasos

Resume qué archivos cambiaron y dile, con la ruta real:

1. En una terminal, en la raíz: `pnpm dev`
2. En una sesión de Claude Code abierta en la raíz: `/pickprompt live`
