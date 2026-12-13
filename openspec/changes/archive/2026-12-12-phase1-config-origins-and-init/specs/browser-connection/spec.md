# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Aviso de origen no permitido
Cuando el origen de la app no está permitido, el panel MUST decir cuál es y dónde añadirlo, sin recibir el token.

#### Scenario: App en otra dirección
- **WHEN** el overlay pide el token desde un origen que no está en la lista
- **THEN** el panel muestra ese origen y que se añade a `origins`
