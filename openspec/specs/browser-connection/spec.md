# browser-connection Specification

## Purpose
Conexión segura y resistente entre el overlay del navegador y el servidor local: negociación del token solo para orígenes locales, CORS acotado, canal en vivo hacia el overlay y recuperación automática tras cortes.

## Requirements

### Requirement: Negociación del token para orígenes locales
El servidor MUST entregar el token de la sesión al overlay solo cuando la petición provenga de un origen de la lista `origins`, que por defecto son `localhost` y `127.0.0.1` en cualquier puerto, y MUST rechazar con 403 cualquier otro origen.

#### Scenario: Origen local
- **WHEN** el overlay pide el token desde `http://localhost:3000`
- **THEN** el servidor responde con el token de la sesión

#### Scenario: Origen externo
- **WHEN** una página de un origen que no está en la lista pide el token
- **THEN** el servidor responde 403 y no revela el token

#### Scenario: Origen añadido
- **WHEN** `origins` contiene `http://mi-app.test:8080` y el overlay pide el token desde ahí
- **THEN** el servidor lo entrega

#### Scenario: Cualquier origen
- **WHEN** `origins` contiene `*`
- **THEN** se entrega a cualquier origen y `serve` avisa del riesgo al arrancar

### Requirement: CORS acotado
El servidor MUST responder a las peticiones del navegador con CORS limitado al origen permitido que hizo la petición, y MUST NOT usar el comodín `*` en la respuesta.

#### Scenario: Petición con preflight
- **WHEN** el navegador envía una petición previa `OPTIONS` desde un origen permitido
- **THEN** el servidor la acepta y permite solo ese origen y el encabezado del token

### Requirement: Canal en vivo hacia el overlay
El servidor MUST empujar al overlay por WebSocket las respuestas de los eventos y los cambios de estado del agente, y MUST exigir el token para abrir el canal.

#### Scenario: Respuesta empujada
- **WHEN** Claude responde un evento enviado por el overlay
- **THEN** el overlay recibe la respuesta por el WebSocket sin consultar de nuevo

#### Scenario: Canal sin token
- **WHEN** se intenta abrir el WebSocket sin token válido
- **THEN** el servidor cierra la conexión

### Requirement: Reconexión del overlay
El overlay MUST reconectarse solo, con espera creciente, cuando el WebSocket se cierra o el servidor reinicia, MUST renegociar el token si el servidor lo cambió, y MUST NOT dejar de funcionar por un corte.

#### Scenario: Reinicio del servidor
- **WHEN** el servidor se reinicia con el overlay abierto
- **THEN** el overlay recupera la conexión, renegocia el token y vuelve a mostrar el estado del agente sin recargar la página

#### Scenario: Evento pendiente durante un corte
- **WHEN** el WebSocket cae después de enviar un evento
- **THEN** al reconectar el overlay consulta el resultado del evento y lo muestra

### Requirement: Compatibilidad con CSP
El overlay MUST funcionar en una aplicación con una política de seguridad de contenido que permita el script del servidor local y la conexión a él, y MUST NOT requerir `unsafe-eval` ni `unsafe-inline` de scripts.

#### Scenario: Aplicación con CSP estricta
- **WHEN** la página declara una CSP que solo permite el origen del servidor local para scripts y conexiones
- **THEN** el overlay carga, se conecta y completa un envío y su respuesta

### Requirement: Aviso de origen no permitido
Cuando el origen de la app no está permitido, el panel MUST decir cuál es y dónde añadirlo, sin recibir el token.

#### Scenario: App en otra dirección
- **WHEN** el overlay pide el token desde un origen que no está en la lista
- **THEN** el panel muestra ese origen y que se añade a `origins`

### Requirement: Varias pestañas
Con varias pestañas abiertas, cada una MUST mostrar solo las respuestas y la cola de sus propios pedidos, y todas MUST reflejar el estado del agente.

#### Scenario: Dos pestañas
- **WHEN** dos pestañas envían un pedido cada una
- **THEN** cada respuesta aparece solo en la pestaña que la pidió
