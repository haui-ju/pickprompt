## 1. Red de seguridad

- [x] 1.1 Ejecutar pruebas, tipos, pruebas de navegador y medir el bundle. Verificación: quedan anotados el número de pruebas y el tamaño de partida.
- [x] 1.2 Añadir pruebas del comportamiento del servidor que no está cubierto (401 antes que 404, cuerpo no JSON, preflight, formato SSE). Verificación: pasan contra el código actual.

## 2. Herramientas

- [x] 2.1 Añadir oxlint y Prettier con los scripts `lint` y `format`. Verificación: `pnpm lint` analiza los archivos `.ts` y `.tsx`.

## 3. Protocolo compartido

- [x] 3.1 Crear `project/common` con subpaths y mover esquemas, tipos, estados y códigos de error. Verificación: cada definición existe una sola vez y el overlay no incluye Zod.

## 4. Servidor

- [x] 4.1 Migrar a Hono con rutas en `routes/` y el SSE con su helper. Verificación: las pruebas de 1.2 y las existentes pasan sin cambiar sus aserciones.
- [x] 4.2 Reorganizar en carpetas, eliminar `index.ts` y exponer subpaths. Verificación: ningún archivo solo re-exporta.
- [x] 4.3 Validar con Zod los archivos de sesión y configuración, e inyectar ruta y reloj. Verificación: pruebas de archivo ausente, corrupto y válido.

- [x] 4.4 Organizar el servidor en módulos con controlador y servicio. Verificación: los servicios no importan Hono y las pruebas pasan sin cambiar aserciones.

- [x] 4.5 Renombrar `overlay` a `ui` y `protocol` a `common`, sin cambiar las direcciones `/overlay.js` ni `/overlay/socket`. Verificación: pruebas en verde e instalación desde git correcta.

## 5. CLI y UI

- [x] 5.1 Separar los comandos en `commands/` y validar los datos del SSE en `poll`. Verificación: mismas salidas y códigos de salida.
- [x] 5.2 Usar el protocolo compartido en el overlay. Verificación: pruebas en verde y bundle no mayor que el de partida más un 5 %.

## 6. Cierre

- [x] 6.1 Pasar `lint` y `format` en todo `project/`. Verificación: sin errores y sin comentarios en el código.
- [x] 6.2 Actualizar el `package.json` de la raíz e instalar desde una copia git temporal. Verificación: `serve` arranca, `/overlay.js` responde e `init` funciona.
- [x] 6.3 Actualizar `project/README.md` y la tabla de deuda técnica del roadmap. Verificación: no describen rutas que no existen.
- [ ] 6.4 Con una sesión real, `/pickprompt live`, un envío desde el navegador y `/pickprompt stop`. Verificación: la respuesta se ve en la página.
