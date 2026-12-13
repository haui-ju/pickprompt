# event-server Specification

## Purpose
Servidor local que recibe eventos de una entrada externa, los pone en cola con identificador, guarda las respuestas del agente y expone el estado del canal y sus métricas, sin salir de localhost.

## Requirements

### Requirement: Recepción de eventos con identificador
El servidor MUST aceptar un evento de tipo `prompt` por HTTP, validar su forma, asignarle un identificador único y un instante de creación, y devolver ese identificador al emisor.

#### Scenario: Evento válido
- **WHEN** se envía un `POST /events` con un `prompt` de texto y un token válido
- **THEN** el servidor responde 201 con el identificador del evento y lo deja en estado `pending`

#### Scenario: Evento inválido
- **WHEN** se envía un `POST /events` sin `prompt` o con un tipo distinto de texto
- **THEN** el servidor responde 400 con el motivo y no encola nada

### Requirement: Consulta del resultado de un evento
El servidor MUST permitir consultar un evento por identificador y devolver su estado (`pending`, `delivered`, `done`, `error`, `answer`), su respuesta si existe y los instantes de creación, entrega y respuesta.

#### Scenario: Evento respondido
- **WHEN** el agente respondió al evento y se consulta `GET /events/{id}`
- **THEN** el servidor devuelve el estado, el mensaje y los tres instantes

#### Scenario: Evento inexistente
- **WHEN** se consulta un identificador que no existe
- **THEN** el servidor responde 404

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

### Requirement: Estado del canal
El servidor MUST exponer si hay un agente escuchando y cuántos eventos están pendientes, y MUST NOT emitir telemetría ni abrir conexiones hacia fuera de la máquina.

#### Scenario: Sin agente
- **WHEN** nadie ha conectado `poll` y se consulta `GET /health`
- **THEN** la respuesta indica `agentConnected: false`

#### Scenario: Con agente
- **WHEN** un `poll` está conectado y se consulta `GET /health`
- **THEN** la respuesta indica `agentConnected: true` y el número de eventos pendientes

### Requirement: Métricas del ciclo
El servidor MUST calcular, por evento y en agregado, la latencia entre creación y entrega, entre entrega y respuesta y de ida y vuelta, y MUST contar los eventos sin entregar o sin respuesta.

#### Scenario: Consulta de métricas
- **WHEN** se consulta `GET /stats` tras varios eventos respondidos
- **THEN** la respuesta incluye mediana y máximo de cada latencia y el número de eventos perdidos

### Requirement: Eventos sin respuesta
El servidor MUST NOT caducar un evento por tiempo. MUST marcarlo `interrupted` cuando se pierde la escucha sin que vuelva en 15 s, o cuando el usuario deja de esperarlo.

#### Scenario: Agente que no responde
- **WHEN** un evento entregado lleva mucho tiempo sin respuesta y el agente sigue conectado
- **THEN** sigue en estado `delivered`

#### Scenario: Agente que desaparece
- **WHEN** el agente se desconecta y no vuelve
- **THEN** el evento queda `interrupted`

### Requirement: Entrega del bundle del overlay
El servidor MUST servir el cargador en `/overlay.js` y el panel en `/app.js` por rutas públicas que no exijan token, y ninguno MUST contener el token de la sesión. El cargador lleva el atajo de Pick configurado.

#### Scenario: Descarga del overlay
- **WHEN** una página local pide `/overlay.js` sin token
- **THEN** el servidor lo entrega con el tipo de contenido de JavaScript

#### Scenario: Descarga del panel
- **WHEN** el cargador pide `/app.js`
- **THEN** el servidor lo entrega sin el token

### Requirement: Publicación del estado del agente
El servidor MUST informar a los overlays conectados cada vez que cambie la presencia del oyente, y MUST incluir el estado actual al abrir un canal nuevo.

#### Scenario: Cambio de presencia
- **WHEN** una sesión de Claude empieza o deja de escuchar
- **THEN** los overlays conectados reciben el nuevo estado del agente

### Requirement: Estilos computados en el elemento
El panel MUST enviar en `element.styles` los valores computados de las propiedades que pide la plantilla del pick, leídos al enviar, y MUST NOT leerlos si la plantilla no los pide. El servidor MUST aceptar `element.styles` y pasarlo a Claude tal cual.

#### Scenario: Tipo con estilos
- **WHEN** el usuario envía con un tipo que pide `color` y `font-size`
- **THEN** el evento trae `element.styles` con los valores reales de esas dos propiedades

#### Scenario: Tipo sin estilos
- **WHEN** el tipo no pide estilos
- **THEN** el elemento no trae `styles`

#### Scenario: Varios picks
- **WHEN** dos picks usan tipos con listas distintas
- **THEN** cada pick trae los estilos de su lista
