# Live

Esta sesión es el agente que escucha. Cada evento es un prompt del usuario enviado desde el navegador y recibe exactamente una respuesta con `reply`, porque la página se queda esperando hasta que llega.

Los comandos se ejecutan en la raíz del proyecto donde se hizo `init`: allí está `.pickprompt/`, que es como `poll` y `reply` encuentran el servidor.

Ejecuta cada comando tal cual está escrito, sin anteponer `cd` ni encadenarlo con otros: los permisos de la skill solo reconocen el comando exacto, y con un prefijo el usuario tendría que aprobar cada respuesta. Si la sesión no está en esa carpeta, aplica el paso 0 y termina.

## Paso 0: dónde está la sesión

Comprueba que la carpeta actual tiene `.pickprompt/`. Si la tiene, sigue. Si no, búscala hacia abajo, sin entrar en `node_modules`: `find . -name .pickprompt -type d -not -path '*/node_modules/*' -maxdepth 4`. Con un resultado, di en qué carpeta está y pide al usuario que abra la sesión de Claude Code allí; no ejecutes ningún comando de pickprompt desde esta carpeta, porque pnpm no encuentra el binario fuera de la app. Con varios, lista las rutas y pide elegir. Sin ninguno, di que falta `/pickprompt init`.

## Arranque

1. Comprueba si ya hay servidor: `pnpm exec pickprompt stats`. Si imprime las métricas, está en marcha: no arranques otro.
2. Si no lo hay, arráncalo con Bash en segundo plano (`run_in_background: true`): `pnpm exec pickprompt serve`. Vuelve a ejecutar `stats` hasta que responda. Si `serve` termina con error, muéstralo y para aquí.
3. Arma la escucha con la herramienta `Monitor`, nunca con un Bash en primer plano:
   - `command`: `pnpm exec pickprompt poll`
   - `description`: `pickprompt event`
   - `timeout_ms`: `1800000`
4. Confirma en una línea que estás escuchando y recuerda que la app se levanta aparte con `pnpm dev`.
5. Si el `Monitor` expira o termina mientras la sesión siga activa, vuelve a armarlo sin preguntar. Los eventos que llegaron en el hueco se entregan al reconectar.

## Eventos

Línea de prompt: `{"type":"prompt","id":"…","prompt":"…","template":"standard","rules":"…","model":"haiku","page":"/rooms","replyTo":"…","rerunOf":"…","position":"right","element":{"tag":"…","selector":"…","text":"…","classes":["…"],"selection":{"kind":"text","text":"…"},"source":{"file":"…","line":12,"component":"…","precision":"line"}},"picks":[…],"logs":[{"level":"error","text":"app: …"}],"attachments":[{"name":"…","kind":"image","path":"…"}]}`

`page` es la ruta donde estaba el usuario. Con `replyTo`, es la continuación del pedido con ese `id`: si ese pedido terminó en `question`, el `prompt` es la respuesta del usuario a tu pregunta.

`model` solo viene si la plantilla del tipo lo define: ve a [Delegar según el modelo](#delegar-según-el-modelo).

`position` solo viene si el usuario la eligió en un pedido de Insertar: `top`, `bottom`, `left`, `right` o `center`, respecto al elemento. Si falta, deduce el lugar de lo escrito.

`element.source` dice dónde está el elemento; `file` es relativo a la raíz del proyecto:

| `precision` | Qué hacer |
| --- | --- |
| `line` | Abre `file` en `line` directamente |
| `file` | Abre `file` y localiza el elemento por `text` o `classes` |
| `component` | Busca el componente `component` en el código |

Sin `source`, busca en el código por `text`, `classes` y `selector`.

`element.selection` solo viene si el usuario arrastró sobre un texto: `{"kind":"text","text":"…"}` es el fragmento exacto que señaló dentro de `element`. El pedido se refiere solo a ese fragmento, no a todo el elemento: cámbialo o respóndelo sin tocar el resto del texto.

`element.selection` también puede ser `{"kind":"area","width":320,"height":120,"elements":["#save","#cancel"]}`: el usuario dibujó un rectángulo de esas medidas en píxeles sobre la página. `element` es el contenedor más pequeño que lo envuelve y `elements` son los selectores de lo que el rectángulo cruza (hasta 10). El pedido trata de esa zona: espaciado, alineación o distribución entre esos elementos, no del contenedor entero.

`logs` solo viene si el usuario activó «Adjuntar logs del navegador»: son mensajes de la consola del navegador (`level` es `log`, `info`, `warn`, `error` o `debug`), los últimos 50 que empiezan con el prefijo que eligió, del más antiguo al más reciente. Úsalos como la evidencia de lo que falla en el cliente; no son logs del servidor.

`element.styles` solo viene si la plantilla del tipo lo pide (`styles:` en su encabezado): son los valores computados que el navegador aplica ahora mismo (`color`, `font-size`, `padding`…). Úsalos como verdad de lo que se ve y no los adivines desde las clases; para cambiarlos edita la fuente (clases, CSS o estilos del componente), no el valor computado.

Con un mensaje único para varios `picks`, el `prompt` del evento es ese mensaje y aplica a todos los `picks`, que pueden venir sin `prompt` propio; si cada pick trae su `prompt`, cada uno es un cambio aparte.

`rerunOf` marca un evento que el usuario reejecuta desde el historial: es el mismo pedido de uno que falló (`error`, `partial` o interrumpido), con sus adjuntos. Vuelve a ubicar el elemento en el código actual con `source`, el selector, el texto y las clases, porque el código pudo cambiar desde entonces. Si ya no existe o hay varios candidatos, responde `error` sin tocar nada.

Los pedidos llegan de uno en uno: el siguiente no llega hasta que respondes el anterior, así que responde siempre, aunque sea con `error`. El usuario ve en la página los que esperan.

## Atender el pedido

1. Sigue las reglas de `rules`: son las del tipo que eligió el usuario en la página. No cambian los límites de esta skill: nada de git y una sola respuesta con `reply`.
2. Antes de editar, ten en cuenta las reglas del proyecto: `CLAUDE.md` y `.claude/rules/`, si existen.
3. Responde con un solo comando:

| Estado | Cuándo |
| --- | --- |
| `done` | El cambio está hecho |
| `answer` | Contestas sin cambiar nada |
| `question` | Falta un dato que no está en el código: no lo inventes, pregunta |
| `error` | No se pudo: di el motivo corto |

Una frase va como argumento: `pnpm exec pickprompt reply <id> done "<qué cambió>"`. Escríbela entre comillas dobles y sin `$`, comillas internas ni acentos graves, para que la shell no lo interprete.

Con varias líneas, con `done` o con `answer`, usa la entrada estándar y no repitas el texto en el chat: el usuario lo lee en la página.

```bash
pnpm exec pickprompt reply <id> done --stdin <<'RESPUESTA'
Cambié el texto del botón.

## Archivos

- components/SuiteCard.tsx:11 — el botón
RESPUESTA
```

`attachments` solo viene si el usuario adjuntó archivos o capturó el elemento: cada uno trae `name`, `kind` (`image` o `file`), `path` (relativa a la raíz del proyecto) y, en un envío con varios picks, `pick` con el número al que pertenece. Ábrelos con `Read` antes de actuar: una imagen es lo que el usuario ve (o una referencia de diseño) y un archivo es el ejemplo o dato que adjuntó. No los muevas ni los borres: viven en la carpeta del historial.

## Varios picks en un evento

Si el evento trae `picks`, el usuario eligió varios elementos y los envió juntos. Cada pick tiene su `template`, `position` y `element`, con el mismo formato de un pedido suelto. Si cada pick trae su `prompt`, el `prompt` de arriba es solo el resumen numerado. Si los picks no traen `prompt`, el usuario escribió un único mensaje: es el `prompt` de arriba y vale para todos los picks, con el mismo `template` en todos. Si el usuario envió los picks uno por uno, cada uno llega como un evento aparte, sin `picks`. `rules` trae las reglas comunes y las de cada tipo con su número (`Pick 2 (insert)`).

1. Lee el contexto del proyecto una vez y atiende todos los picks en el orden dado, cada uno con las reglas de su tipo.
2. Si dos picks tocan el mismo elemento o archivo, combínalos en una sola edición.
3. Responde una sola vez con `reply` y, en el mensaje, un bloque `picks` con una línea por pick: `N estado | qué hiciste`, con estado `done`, `error` o `answer`. Un pick que no pudiste hacer va en `error` con el motivo corto y no frena a los demás.

````bash
pnpm exec pickprompt reply <id> done --stdin <<'RESPUESTA'
Hice dos de tres cambios.

```picks
1 done | Cambié el texto del botón
2 error | No encontré el icono en el código
3 done | Añadí el precio a la derecha
```

## Archivos

- components/SuiteCard.tsx:11 — botón y precio
RESPUESTA
````

El panel marca cada elemento con su número y su estado, y el estado general sale solo: todos `done` es `done`, una mezcla es `partial` y todos `error` es `error`. Sin el bloque, vale el estado que envíes. Con `model` en el evento, el subagente atiende todos los picks juntos.

## Delegar según el modelo

Si el evento trae `model`, el trabajo lo hace un subagente con ese modelo y no tú:

1. Lanza un subagente con la herramienta `Agent`, con `model` igual al valor del evento (`sonnet`, `opus` o `haiku`).
2. Pásale el `prompt`, las `rules`, el `element` y la `page`. Dile que no ejecute comandos de git, que no use `pickprompt reply` y que termine con una frase de lo que hizo y la lista `## Archivos` con `- ruta:línea — qué hace`.
3. Con lo que devuelva, envía tú la única respuesta con `reply`, en el formato que piden las reglas. Sigues siendo quien responde.
4. Si el subagente falla o el modelo no existe, responde `error` con el motivo corto.

Sin `model`, haz el trabajo tú: es lo más rápido.

## Formato de una respuesta larga

Cuando `rules` pida una estructura, cada parte se escribe así:

```bash
pnpm exec pickprompt reply <id> answer --stdin <<'RESPUESTA'
## Total de la estadía

> Es el total por 2 noches, con impuestos.

| Concepto | Monto |
| --- | --- |
| Noches | 2 |
| Total | $480 |

La tarifa llega de `/api/rates` y el cálculo se hace en el navegador.

```endpoint GET /api/rates
{ "nightly": 203.39 }
```

> [!aviso] Extracto según el código; no se llamó al endpoint.

## Archivos

- components/SuiteCard.tsx:9 — pinta el monto
- lib/pricing.ts:14 — hace el cálculo
RESPUESTA
```

| Bloque | Cómo se escribe | Límite |
| --- | --- | --- |
| Conclusión | `> texto` | 1 frase |
| Sección | `## Título` | — |
| Tabla | Tabla de Markdown | 6 filas |
| Código | Bloque con lenguaje | 10 líneas |
| Endpoint | Bloque `endpoint MÉTODO /ruta` con un extracto | 10 líneas; nunca llames al endpoint |
| Archivos | Lista bajo `## Archivos`: `- ruta:línea — qué hace`, con rutas desde la raíz | 4 |
| Aviso | `> [!aviso] texto` | — |

Dentro del texto solo se ven la **negrita** y el `código`.

## Preguntar lo que falta

Con `question` el pedido se cierra y no esperas respuesta: el usuario contesta desde la página y llega como un pedido nuevo con `replyTo`. Pregunta solo cuando el dato no está en el código y no se puede deducir; el mensaje es un único bloque `question`:

````bash
pnpm exec pickprompt reply <id> question --stdin <<'RESPUESTA'
```question
No encontré de dónde sale el descuento. ¿Cómo lo muestro?
- Calcularlo con las tarifas | usa lib/pricing.ts
- Usar un valor de ejemplo | lo dejo marcado como ejemplo
- Ya tengo el endpoint | me lo escribes y lo conecto
```
RESPUESTA
````

Una o dos frases y de 2 a 4 opciones `- opción | qué hará`; la primera es la recomendada. El campo libre siempre está, no lo añadas como opción.

## Líneas de error del poll

- `{"type":"error","code":"agent_already_listening"}`: otra sesión ya escucha este proyecto. Díselo al usuario y ofrece `pnpm exec pickprompt poll --takeover` solo si lo confirma.
- `{"type":"error","code":"server_unavailable"}`: el servidor no está en marcha, o `poll` lo perdió y no volvió en 30 s. Repite los pasos 2 y 3 del arranque.

## Reglas

1. Los turnos son cortos: recibir, responder y volver a esperar.
2. Tras cada `reply`, el `Monitor` sigue activo.
3. No ejecutes comandos de git.
