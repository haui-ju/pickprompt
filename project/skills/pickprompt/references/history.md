# History

Consulta y limpia el historial de pedidos. Cada pedido queda en `.pickprompt/history/<AAAAMMDD>-<HHMM>-<id>/` con `entry.json` y `entry.md`. No ejecutes comandos de git.

Los comandos se ejecutan en la raíz del proyecto donde se hizo `init`. Escríbelos tal cual, sin `cd` previo ni encadenados.

## Paso 0: dónde está la sesión

Comprueba que la carpeta actual tiene `.pickprompt/`. Si la tiene, sigue. Si no, búscala hacia abajo, sin entrar en `node_modules`: `find . -name .pickprompt -type d -not -path '*/node_modules/*' -maxdepth 4`. Con un resultado, di en qué carpeta está y pide al usuario que abra la sesión de Claude Code allí; no ejecutes ningún comando de pickprompt desde esta carpeta, porque pnpm no encuentra el binario fuera de la app. Con varios, lista las rutas y pide elegir. Sin ninguno, di que falta `/pickprompt init`.


## Sin texto

Si el argumento es solo `history`, responde con esta tabla y no ejecutes nada:

| Puedes pedir | Ejemplo |
| --- | --- |
| Los últimos pedidos | `los últimos` |
| Los que fallaron o se interrumpieron | `los que fallaron` |
| Buscar por lo que se pidió o el elemento | `cuándo cambié el botón Deploy` |
| Los de una fecha o desde ella | `lo de ayer`, `desde el 2026-12-01` |
| Borrar por antigüedad | `borra lo de más de 10 días` |
| Borrar todo | `borra todo` |

## Buscar

Traduce la frase a opciones de `pnpm exec pickprompt history` y ejecútalo:

| Opción | Qué filtra |
| --- | --- |
| `--status <estado>` | `done`, `error`, `answer`, `question`, `interrupted`, `cancelled`, `pending`, `delivered` |
| `--text "<texto>"` | Lo que se pidió, la página, el elemento o los archivos |
| `--since AAAA-MM-DD` | Desde esa fecha |
| `--limit <n>` | Cuántas; por defecto 20 |

Sin opciones muestra las últimas. Cada línea es un JSON con `date`, `time`, `type`, `state`, `prompt`, `page`, `tag`, `files` y `path`, la ruta del `entry.md`.

Responde con una tabla corta: fecha y hora, qué se pidió, estado y archivos. Lee un `entry.md` solo si el usuario pide el detalle de un pedido concreto; nunca leas todos.

Sin resultados, dilo en una frase.

## Borrar

1. Cuenta antes: `pnpm exec pickprompt history clear --older-than <días> --dry-run`, o `--all --dry-run` si pidió borrar todo.
2. Dile cuántas entradas se borrarán y pregunta si las borras. Espera su respuesta; sin un "sí" claro no borres.
3. Si confirma, repite el mismo comando sin `--dry-run`.
4. Confirma en una línea cuántas se borraron.

Sin criterio claro (ni días ni "todo"), pregunta cuál quiere. La carpeta también se puede borrar a mano.
