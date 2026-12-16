# pickprompt — roadmap

Una fase a la vez; cada una termina con su criterio de salida cumplido antes de empezar la siguiente. Las características (`F{fase}.{n}`) están descritas en [FEATURES.md](FEATURES.md). Cada fase se trabaja como uno o más changes de OpenSpec; los nombres sugeridos van en cada sección.

## Vista general

| Fase | Nombre | Objetivo en una frase | Depende de | Riesgo | Características |
| --- | --- | --- | --- | --- | --- |
| 0 | Comunicación con Claude | Demostrar que el mensaje del navegador llega a Claude, Claude responde y el overlay reacciona | Nada | Alto | F0.1–F0.13 |
| 1 | Núcleo | Pick sólido y contexto correcto: ruta y componente propio | Fase 0 | Medio | F1.1–F1.30, y F2.25–F2.27 adelantadas |
| 2 | Ciclo completo y experiencia | Reemplazar a Impeccable en el trabajo diario en Rupert | Fase 1 | Medio | F2.1–F2.32 |
| 3 | Multi-pick y adjuntos | Varios cambios en un solo envío, con adjuntos y estilos computados | Fase 2 | Medio | F3.1–F3.9, F3.12–F3.20 |
| 4 | Más formas de capturar contexto | Área, texto, animaciones, logs y markdown | Fase 3 | Bajo | F4.1–F4.9 |
| 5 | v1.0 | Rendimiento verificado, pruebas completas, documentación y publicación | Fase 4 | Bajo | F5.1–F5.9 |

Después de la v1: reglas de medición, replay de sesión y consola y red completas (backlog en FEATURES.md).

---

## Fase 0 — Comunicación con Claude

**Estado:** cerrada el 2026-12-12. Los resultados están en [PHASE0-FINDINGS.md](PHASE0-FINDINGS.md); R5 quedó reabierto para permisos fuera del modo automático. Los nombres de esta sección son los de entonces: `overlay` es hoy `ui`.

**Por qué va primero:** todo el proyecto depende de que el canal con Claude sea fiable. Si falla, se cambia de enfoque antes de invertir en lo demás.

**Qué se construye:** lo mínimo instalable (manual y por prompt) para que el ciclo completo funcione: overlay mínimo, servidor local, poll para `Monitor`, comando `pickprompt reply`, skill mínima y respuesta visible en la página.

| Bloque | Resultado |
| --- | --- |
| Esqueleto | Monorepo pnpm con `server`, `overlay`, `cli` y `skill`, que compila e instala desde GitHub (F0.1) |
| Servidor | HTTP y WebSocket con cola de eventos con identificador (F0.2) |
| Navegador | Overlay con Pick básico, caja de texto y envío (F0.3) |
| Hacia Claude | Poll de una línea JSON para `Monitor`, con re-armado automático (F0.4) |
| Desde Claude | `pickprompt reply <id> <estado> <mensaje>` (F0.5) |
| De vuelta al usuario | El overlay muestra la respuesta y marca el elemento en verde o rojo (F0.6) |
| Contrato | Skill `/pickprompt` mínima: por cada evento, Claude responde con `reply` (F0.7) |
| Instalación | Manual (`pnpm add -D` + `init`) y por prompt (F0.8, F0.9) |
| Observabilidad | Detección de agente conectado y medición de latencia y pérdidas (F0.10, F0.11) |
| Cierre | Registro de hallazgos con el veredicto de R1 a R9 (F0.12) |

**Criterio de salida**
- Demo de punta a punta en la app Next de prueba (Rupert queda aplazado): instalar por prompt, `/pickprompt live`, Pick, escribir "di hola", Claude responde y el overlay muestra la respuesta y marca el elemento.
- Latencia de ida y vuelta medida y cero eventos perdidos en la prueba.
- Los nueve riesgos con veredicto: resuelto, mitigado o bloqueante.

**Si algo bloquea:** se detiene el plan y se evalúa un canal alternativo (por ejemplo un servidor MCP local en vez de `Monitor`) antes de la fase 1.

**Changes de OpenSpec (4, en este orden)**

| # | Change | Características | Riesgos | Se prueba con |
| --- | --- | --- | --- | --- |
| 1 | `phase0-claude-channel` | F0.1, F0.2, F0.4, F0.5, F0.7, F0.10 (servidor), F0.11 | R1–R5 | `curl` simulando eventos, sin navegador |
| 2 | `phase0-overlay-roundtrip` | F0.3, F0.6, F0.10 (aviso en overlay) | R6–R8 | El navegador en `project/examples/` |
| 2b | `phase0-install-skill` | F0.8, F0.13 | — (permite probar el change 2) | Instalación desde GitHub en un proyecto Next de prueba |
| 3 | `phase0-install-and-findings` | F0.9, F0.12 | R9 | Instalación por prompt en la app Next de prueba |

El change 1 es una puerta de decisión: si el canal con Claude falla, se evalúa el canal alternativo antes de seguir. Cada change anota su parte en `docs/PHASE0-FINDINGS.md` y el último la consolida.

---

## Deuda técnica conocida de la fase 0

Saldada con `phase1-code-cleanup`: servidor con Hono, código compartido en `project/common`, controladores y servicios, carpetas por responsabilidad, validación con Zod en los bordes y lint con oxlint y Prettier. "Sin comentarios" y "un símbolo por archivo" no tienen regla automática y se revisan a mano.

---

## Fase 1 — Núcleo

**Qué se construye:** endurece lo de la fase 0 y agrega lo que hace que Claude reciba el contexto correcto.

| Bloque | Resultado |
| --- | --- |
| Robustez | Servidor con reconexión y cola con identificadores (F1.1); poll que no se queda mudo (F1.2) |
| Rendimiento | Cargador de 1,9 KB como máximo y panel bajo demanda, de 31,7 KB como máximo (F1.3); resaltado con un solo `requestAnimationFrame` (F1.6) |
| Aislamiento | Overlay en Shadow DOM (F1.4) |
| Pick y envío | Pick con etiqueta y barra de prompt (F1.5, F1.7) |
| Contexto | Resolver de ruta y componente propio más cercano, saltando librerías (F1.8); doble estrategia de fuente con respaldo por búsqueda (F1.9) |
| Higiene | Atajos configurables, `Alt + P` para Pick (F1.10); cero telemetría (F1.11); sin banners (F1.12) |
| Diseño | Maqueta HTML aprobada (F1.26); `DESIGN.md` y componentes (F1.27); tema claro u oscuro (F1.28) |
| Preguntar | Preguntar sobre la interfaz con respuesta estructurada y archivos que se abren en el editor (F2.25, F2.26, F2.27) |
| Instalación | `remove` (F1.14); `init` con formulario y puerto (F1.23) |
| Preferencias y seguridad | `config.yaml` (F1.15); entrega de pendientes apagada por defecto (F1.16); sin límite de tiempo (F1.21); orígenes permitidos (F1.22); servidor apagado y pedidos en cola (F1.29, F1.30) |

**Criterio de salida:** en apps de prueba locales, Pick sobre un botón de Radix y Claude recibe `archivo:línea` y el componente propio, no el de la librería. Pruebas con React 18 y React 19.

**Changes, en este orden:**

| # | Change | Características | Estado |
| --- | --- | --- | --- |
| 1 | `phase1-code-cleanup` | Ajustes de la fase 0 a las reglas de código | Archivado |
| 2a | `phase1-ui-mockup` | F1.26 | Archivado |
| — | `phase1-live-activity` | F2.29, adelantada | Archivado |
| 2b | `phase1-design-system` | F1.27 | Archivado |
| 2c | `phase1-ui-components` | F1.27 (ampliada) | Archivado |
| 3 | `phase1-source-resolver` | F1.8, F1.9 | Archivado |
| 3b | `phase1-ask-interface` | F2.2, F2.25, F2.26, F2.27 | Archivado |
| 4 | `phase1-config-origins-and-init` | F1.14, F1.15, F1.22, F1.23, F1.28 | Archivado |
| 5 | `phase1-delivery-rules` | F1.1, F1.2, F1.16, F1.21, F1.29, F1.30 | Archivado |
| 6 | `phase1-loader-and-pick` | F1.3–F1.7, F1.10–F1.12, F1.31, F2.8, F2.9 | Archivado |
| 6b | `phase1-monorepo-session` | F1.23, F1.33 | Archivado |
| 7 | `phase1-clean-backend` | Limpieza de `common`, `server` y `cli` y prueba de arquitectura (sin IDs: deuda técnica) | Archivado |
| 8 | `phase1-ui-lib` | Librerías de `ui` en `lib/` con su `index` y puntos de entrada en `entries/` (sin IDs: deuda técnica) | Archivado |
| 9 | `phase1-ui-components` | `components-app/`, componente como carpeta con `index.tsx` y CSS que se registra solo (sin IDs: deuda técnica) | Archivado |
| 10 | `phase1-ui-stores` | Estado global en `global-store/`, `requestStore` partido por temas y panel hasta 31,7 KB (sin IDs: deuda técnica) | Archivado |

El change 3 empieza con una prueba corta en Next, con componentes de servidor y de cliente, porque es lo más incierto de la fase. Puede hacerse mientras se revisa la maqueta.

---

## Fase 2 — Ciclo completo y experiencia

**Qué se construye:** el flujo completo para el uso diario y la experiencia visual.

| Bloque | Resultado |
| --- | --- |
| Ciclo | Canal con contexto completo (F2.1, F2.3); edición directa (F2.2); respuesta en la barra (F2.4) |
| Estados visuales | Velo de carga, rojo de error y verde de éxito sobre el componente (F2.5, F2.6, F2.7) |
| Barra | Arrastrarla desde su asa y posición recordada (F2.8, F2.9) |
| Agente | Skill `/pickprompt` completa y lectura de reglas del proyecto (F2.10, F2.11) |
| Instalación y seguridad | Línea fija sin token, token negociado, puerto por proyecto (F2.12, F2.13, F2.14); `check` (F2.15); instalación desde GitHub (F2.16) |
| Calidad | Criterios de Frontman como aceptación (F2.17) |
| Plantillas | Tipos de cambio en `.pickprompt/templates/`, reglas comunes y selector en la interfaz (F2.22, F2.23, F2.24) |
| Aprobaciones | Avisar en el panel cuando Claude espera que apruebes algo (F2.32) |
| Insertar y completar | Posición al insertar y preguntar el dato que falta en lugar de inventarlo (F2.30, F2.31) |
| Respuestas y modelos | Modelo por plantilla (F2.28); la actividad en vivo (F2.29) ya está construida |
| Historial | Carpeta por prompt (F2.18), detalle que aporta Claude (F2.19), consultar y limpiar con `/pickprompt history` (F2.20, F2.21) |

**Criterio de salida:** instalado en la app de pruebas: Pick, prompt, edición, HMR y animación verde; `layout.tsx` queda sin cambios en git. Aquí ya reemplaza a Impeccable en el trabajo diario.

Buena parte se adelantó al MVP 1 (edición directa, preguntar con respuesta con formato, estados sobre el elemento, barra movible, línea fija, token y puerto). El historial se consulta en el MVP 2 desde Claude; su ventana en la página es del MVP 3 (F3.12).

**Changes, en este orden:**

| # | Change | Características | Estado |
| --- | --- | --- | --- |
| 1 | `phase2-templates-and-types` | F2.22, F2.23, F2.24, F2.11, F2.3 | Archivado |
| 2 | `phase2-questions-and-insert` | F2.31, F2.30, F2.27 (bloque de pregunta) | Archivado |
| 3 | `phase2-history` | F2.18–F2.21, F2.10 | Archivado; prueba manual en el cierre del MVP |
| 4 | `phase2-claude-integration` | F2.32, F2.28 (empieza con una prueba de los hooks) | Archivado; prueba de hooks y de modelo en el cierre del MVP |
| 5 | `phase2-check-and-close` | F2.15, F2.17 | Archivado; validación manual en el cierre del MVP |
| 6 | `phase2-live-activity` | F2.33 | Archivado; se comprueba en el cierre del MVP |

---

## Fase 3 — Multi-pick y adjuntos

**Qué se construye:** varios cambios en un solo envío para ahorrar tokens, y más contexto por pick.

| Bloque | Resultado |
| --- | --- |
| Multi-pick | Varios picks numerados, cada uno con su instrucción (F3.1, F3.2) |
| Borrador y envío | Lista en borrador editable y un envío único con todos los cambios (F3.3, F3.4) |
| Estado | Indicador por pick tras el envío; combinación de cambios sobre el mismo elemento (F3.5, F3.6) |
| Adjuntos | Archivos e imágenes, y captura de pantalla del elemento (F3.7, F3.8) |
| Contexto técnico | Estilos computados cuando la plantilla los pide (F3.9) |
| Historial visual | Diálogo con el historial y reejecución de los fallidos (F3.12) |

**Criterio de salida:** tres picks enviados juntos y resueltos en una pasada, cada uno con su estado; un prompt con captura adjunta llega completo.

**Changes:**

| # | Change | Features | Estado |
| --- | --- | --- | --- |
| 1 | `fase3-multi-pick-y-envio-unico` | F3.1–F3.6 | Archivado; prueba manual en el cierre del MVP |
| 2 | `fase3-estilos-computados` | F3.9 | Archivado; prueba manual en el cierre del MVP |
| 3 | `fase3-adjuntos-y-captura` | F3.7, F3.8 | Archivado; prueba manual en el cierre del MVP |
| 4 | `fase3-dialogo-de-historial` | F3.12 | Archivado; prueba manual en el cierre del MVP |
| 5 | `fase3-multi-pick-del-dock` | F3.1 (según la maqueta) | Archivado; prueba manual en el cierre del MVP |
| 6 | `fase3-multi-pick-ajustes` | F3.13, F3.14 | Archivado; prueba manual en el cierre del MVP |
| 7 | `fase3-ajustes-de-uso` | F3.15, F1.3 (barra al iniciar), F1.32 | Archivado; prueba manual en el cierre del MVP |
| 8 | `fase3-uso-del-multi-pick` | F3.16 | Archivado; prueba manual en el cierre del MVP |
| 9 | `fase3-avisos-y-envio-en-lista` | F3.17 | Archivado; prueba manual en el cierre del MVP |
| 10 | `fase3-tipo-con-mensaje-unico` | F3.18 | Archivado; prueba manual en el cierre del MVP |
| 11 | `fase3-tipo-sigue-al-mensaje-y-cola` | F3.15, F3.19 | Archivado; prueba manual en el cierre del MVP |
| 12 | `fase3-uso-real-y-aislamiento` | F3.20 | Archivado; prueba manual en el cierre del MVP |
| 13 | `fase3-hilo-de-la-tanda` | F3.19, F3.21 | Archivado; prueba manual en el cierre del MVP |
| 14 | `fase3-popups-arrastrables` | F3.22 | Archivado; prueba manual en el cierre del MVP |

---

## Fase 4 — Más formas de capturar contexto

| Bloque | Resultado |
| --- | --- |
| Selección | Texto y área, para feedback de espaciado (F4.1, F4.2) |
| Animaciones | Pausar para anotar un fotograma (F4.3) |
| Logs | Check para adjuntar logs, filtrados por prefijo que elige el usuario (F4.4, F4.5) |
| Salida | Copiar como markdown (F4.6) |
| Personalización | Archivo de atajos, preset de look de Rupert y temas por variables CSS (F4.7, F4.8, F4.9) |

**Criterio de salida:** un prompt con área, animación congelada y logs filtrados llega completo; el markdown copiado sirve en otra herramienta.

**Decisiones (2026-12-14):** las piezas nuevas se validan en `docs/design/mockup.html` (grupo «Fase 4»). Los logs son solo del cliente y se recogen desde que carga la página; el panel carga todo lo nuevo bajo demanda para respetar su límite de 31 KB.

**Changes:** el estado de cada uno se lleva en tres pasos: propose (artefactos escritos), apply (código y pruebas) y archive.

| # | Change | Features | Qué completa | Propose | Apply | Archive |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `fase4-seleccion-de-texto` | F4.1 | Seleccionar un fragmento y que el pick lleve el texto exacto y su elemento; abre el tipo de selección del protocolo | ✅ | ✅ | ✅ |
| 2 | `fase4-seleccion-de-area` | F4.2 | Botón «Área» del dock: rectángulo arrastrable con medidas y elementos que cruza | ✅ | ✅ | ✅ |
| 3 | `fase4-pausar-animaciones` | F4.3 | Botón del dock que congela y reanuda animaciones y transiciones | ✅ | ✅ | ✅ |
| 4 | `fase4-logs-de-consola` | F4.4, F4.5 | Botón de logs en el compositor con prefijo; solo del cliente, recogidos desde que carga la página; requiere decidir el presupuesto del cargador | ✅ | ✅ | ✅ |
| 5 | `fase4-copiar-como-markdown` | F4.6 | Botón del compositor que copia el contexto como markdown | ✅ | ✅ | ✅ |
| 6 | `fase4-atajos-y-temas` | F4.7, F4.8, F4.9 | Diálogo «Atajos» editable, preset de look de Rupert y temas por variables CSS | ✅ | ✅ | ✅ |
| 7 | `fase4-validacion-con-playwright` | Criterio de salida | Abrir el navegador con Playwright y recorrer el flujo completo: texto, área, animación congelada, logs filtrados y markdown, en la app de pruebas y con el agente conectado | ✅ | ✅ | ✅ |

---

## Fase 5 — v1.0

| Bloque | Resultado |
| --- | --- |
| Agentes | Modo puente: otros agentes leen el poll; Claude sigue siendo el principal (F5.1) |
| Extensibilidad | Primitivos reutilizables, opcional (F5.2) |
| Calidad | Presupuesto de rendimiento en CI (F5.3); E2E con Playwright (F5.4) |
| Publicación | Documentación (F5.5); npm con Changesets y GitHub Actions (F5.6) |
| Alcance | `init` para otros frameworks y cualquier gestor de paquetes (F5.8, F5.9) |
| Fuente | Adaptadores para Vue, Nuxt, Svelte y Angular (F5.10); marcado opcional al compilar (F5.11) |
| Verificación | Instalación limpia en un segundo proyecto (F5.7) |

**Criterio de salida:** Playwright verde con las metas de rendimiento (cargador de 1,9 KB gzip como máximo, panel de 31,7 KB gzip como máximo, 0 ms de long task en reposo, resaltado a 60 fps); instalación limpia en un proyecto que no sea Rupert.

**Changes, en este orden.** Primero las funciones; las pruebas y la publicación, al final.

| # | Etapa | Change | Features | Estado |
| --- | --- | --- | --- | --- |
| — | Base | `fase5-entorno-de-desarrollo` | F5.12 | Archivado |
| 1 | Funciones | `fase5-frameworks-y-gestores` | F5.8, F5.9 | Aplicado; pendiente de validar por el usuario |
| 2 | Funciones | `fase5-adaptadores-de-fuente` | F5.10, F5.11 | Aplicado; pendiente de validar por el usuario |
| 3 | Funciones | `fase5-modo-puente-y-primitivos` | F5.1, F5.2 | Aplicado; pendiente de validar por el usuario |
| 4 | Pruebas | `fase5-rendimiento-y-e2e` | F5.3, F5.4 | Aplicado; el CI se comprueba al subir los cambios |
| 5 | Pruebas | `fase5-validacion-final` | Pruebas manuales de las fases 2 y 3 | Guion en `VALIDATION.md`; faltan las pruebas del usuario |
| 6 | Publicación | `fase5-documentacion-y-publicacion` | F5.5, F5.6, F5.7 | Propuesta |

Las pruebas manuales pendientes de las fases 2 y 3 se hacen en el change 5: es la excepción a «una fase a la vez», decidida el 2026-12-15. Cada change tiene su propuesta; sus specs, diseño y tareas se escriben cuando le llega el turno.

---

## Reglas para avanzar

| Regla | Detalle |
| --- | --- |
| Una fase a la vez | No se empieza la siguiente sin cumplir el criterio de salida de la anterior |
| Un change por bloque | Cada change cita los IDs de `FEATURES.md` que implementa y lo que queda fuera |
| Sin funciones nuevas fuera de la lista | Lo que no esté en `FEATURES.md` se agrega primero allí |
| Medir, no suponer | El rendimiento y la latencia se verifican con pruebas, no a ojo |
| Git lo maneja el usuario | Claude no hace commits ni push |
