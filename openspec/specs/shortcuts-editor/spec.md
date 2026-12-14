# shortcuts-editor Specification

## Purpose

TBD - created by archiving change fase4-atajos-y-temas. Update Purpose after archive.

## Requirements

### Requirement: Diálogo de atajos
El dock MUST tener un botón «Atajos» que abra un diálogo con una fila por acción (Pick, Apartar capa, Área, Pausar animaciones, Copiar como markdown) mostrando su combinación, y las acciones fijas Enviar (Enter) y Cancelar (Esc) sin edición.

#### Scenario: Abrir el diálogo
- **WHEN** el usuario pulsa «Atajos»
- **THEN** ve cada acción con su combinación actual

### Requirement: Cambiar un atajo
Pulsar la combinación de una fila y luego una nueva combinación MUST guardarla en `.pickprompt/shortcuts.yaml` y aplicarla sin recargar la página.

#### Scenario: Cambiar Pick
- **WHEN** el usuario cambia Pick a `Alt+K` y pulsa Alt+K en la página
- **THEN** Pick se activa y `shortcuts.yaml` dice `pick: Alt+K`

#### Scenario: Combinación inválida o repetida
- **WHEN** el usuario elige `Ctrl+C` o una combinación que ya usa otra acción
- **THEN** no se guarda y la fila muestra el motivo

### Requirement: Restablecer
«Restablecer» MUST devolver todos los atajos a sus valores por defecto y guardarlos.

#### Scenario: Restablecer
- **WHEN** el usuario pulsa «Restablecer»
- **THEN** las filas vuelven a `Alt+P`, `Tab`, `Alt+S`, `Alt+A` y `Alt+M`

### Requirement: Atajos de las nuevas acciones
Con la barra abierta, el atajo de Área MUST activar el modo área y el de Pausa MUST pausar o reanudar las animaciones; el de Markdown MUST copiar el contexto solo con el compositor abierto.

#### Scenario: Alt+A pausa
- **WHEN** el usuario pulsa `Alt+A` con la barra abierta
- **THEN** las animaciones se pausan

### Requirement: Protocolo de atajos
El servidor MUST exponer `GET /shortcuts`, `PUT /shortcuts` (parcial) y `DELETE /shortcuts` con token; el handshake MUST incluir los cinco atajos.

#### Scenario: PUT con una combinación repetida
- **WHEN** se envía `{ "area": "Alt+P" }` estando `pick` en `Alt+P`
- **THEN** responde 400 y el archivo no cambia
