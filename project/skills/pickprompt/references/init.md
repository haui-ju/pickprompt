# Init

Instala pickprompt en una app Next (App Router, pnpm) y la prepara. No ejecutes comandos de git ni edites archivos a mano: el layout y `.gitignore` los cambia `pickprompt init`, que escribe siempre la misma línea.

## 1. Confirmar la raíz

Busca apps Next a partir de la carpeta actual, sin entrar en `node_modules`: un `package.json` que dependa de `next` junto a `app/layout.tsx` o `src/app/layout.tsx`.

| Resultado | Qué hacer |
| --- | --- |
| Una app | Muestra su ruta y el layout que cambiará, y pregunta si es la correcta |
| Varias | Lista las rutas y pregunta cuál |
| Ninguna | Pide la ruta de la app |

En la misma pregunta avisa de que se instalará `pickprompt` desde `github:haui-ju/pickprompt` y que se permitirá su script de compilación. Espera la respuesta antes de instalar o cambiar nada. Si el usuario no confirma, pide otra ruta o termina sin cambios.

Si la app usa npm, yarn o bun (mira el lockfile), dilo y termina: por ahora solo se soporta pnpm.

## 2. Instalar

```bash
pnpm -C <raíz> add -D github:haui-ju/pickprompt
```

Lo normal es que falle con `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`: pnpm no compila paquetes de git sin permiso, y la clave que hay que permitir incluye el commit. El mensaje de error la muestra debajo de `onlyBuiltDependencies`. Copia esa clave entera y repite:

```bash
pnpm -C <raíz> add -D "--allow-build=<clave>" github:haui-ju/pickprompt
```

Usa la clave solo si empieza por `pickprompt@` y apunta a `haui-ju/pickprompt`. Cualquier otro paquete que pida permiso se consulta con el usuario.

## 3. Preparar

```bash
pnpm -C <raíz> exec pickprompt init
```

Si la instalación o `init` fallan, muestra el error tal cual y termina. Cuando `init` no puede editar el layout imprime la línea para añadirla a mano; enséñasela al usuario.

## 4. Siguientes pasos

Resume qué archivos cambiaron y dile, con la ruta real:

1. En una terminal, en la raíz: `pnpm exec pickprompt serve`
2. En otra: `pnpm dev`
3. En una sesión de Claude Code abierta en la raíz: `/pickprompt`
