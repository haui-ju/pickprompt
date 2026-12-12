# Spec Delta

## ADDED Requirements

### Requirement: Entrega del bundle del overlay
El servidor MUST servir el bundle del overlay por HTTP desde una ruta pública que no exija token, y el bundle MUST NOT contener el token de la sesión.

#### Scenario: Descarga del overlay
- **WHEN** una página local pide el bundle del overlay sin token
- **THEN** el servidor lo entrega con el tipo de contenido de JavaScript

### Requirement: Publicación del estado del agente
El servidor MUST informar a los overlays conectados cada vez que cambie la presencia del oyente, y MUST incluir el estado actual al abrir un canal nuevo.

#### Scenario: Cambio de presencia
- **WHEN** una sesión de Claude empieza o deja de escuchar
- **THEN** los overlays conectados reciben el nuevo estado del agente

## MODIFIED Requirements

### Requirement: Acceso protegido por token y solo local
El servidor MUST escuchar solo en `127.0.0.1` y MUST rechazar con 401 toda petición sin el token de la sesión, salvo la entrega del bundle del overlay y la negociación del token desde un origen local. El token se genera al arrancar y se guarda en `.pickprompt/session.json`.

#### Scenario: Petición sin token
- **WHEN** llega cualquier petición sin el encabezado de token a una ruta protegida
- **THEN** el servidor responde 401 y no procesa la petición

#### Scenario: Origen no local
- **WHEN** se intenta conectar desde una interfaz distinta de `127.0.0.1`
- **THEN** el servidor no acepta la conexión

#### Scenario: Negociación desde origen local
- **WHEN** un origen `localhost` pide el token por la ruta de negociación
- **THEN** el servidor lo entrega y las demás rutas siguen exigiéndolo
