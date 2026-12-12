## 1. Prueba construida (F2.29)

- [x] 1.1 Comando `activity`, reenvío del servidor y vista en el panel. Verificación: pruebas en verde.
- [x] 1.2 Hooks en la skill e instrucción para responder preguntas en el chat. Verificación: el frontmatter es válido.
- [x] 1.3 Instalar en la app de prueba con enlace local. Verificación: el ciclo completo funciona con un hook simulado.

## 2. Prueba real

- [x] 2.1 En una sesión interactiva, preguntar desde el panel. Verificación: se anota si aparecen la actividad y el texto por tandas.
- [x] 2.2 Mostrar el texto que llega hasta 5 s después de la respuesta. Verificación: pruebas en servidor y panel.
- [x] 2.3 Registro de ejecuciones de los hooks en `.pickprompt/hooks.log`. Verificación: pruebas en verde.
