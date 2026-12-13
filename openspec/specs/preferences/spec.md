# preferences Specification

## Purpose

Guardar en el proyecto, en un archivo legible y compartido, cómo debe comportarse pickprompt: puerto, direcciones permitidas y tema.

## Requirements

### Requirement: Archivo de preferencias
El servidor MUST leer `port`, `origins` y `theme` de `.pickprompt/config.yaml`, y MUST usar los valores por defecto para lo que falte.

#### Scenario: Sin archivo
- **WHEN** no existe `config.yaml`
- **THEN** usa el puerto 4300, cualquier puerto de `localhost` y `127.0.0.1`, y el tema del sistema

#### Scenario: Archivo con errores
- **WHEN** `config.yaml` no se puede leer o tiene un valor inválido
- **THEN** `serve` termina diciendo qué está mal

#### Scenario: Instalación anterior
- **WHEN** solo existe `config.json`
- **THEN** se respeta su puerto

### Requirement: Elegir el tema
El panel MUST permitir elegir entre sistema, claro y oscuro, y la elección MUST guardarse en `config.yaml` sin perder los comentarios del archivo.

#### Scenario: Cambiar a oscuro
- **WHEN** el usuario elige oscuro
- **THEN** el panel cambia al momento y sigue oscuro al recargar

### Requirement: Qué se comparte por git
`init` MUST ignorar solo `session.json`, `history/` y `hooks.log` dentro de `.pickprompt/`, y MUST corregir la línea `.pickprompt/` de instalaciones anteriores.

#### Scenario: Instalación anterior
- **WHEN** `.gitignore` contiene `.pickprompt/`
- **THEN** la línea se sustituye por las tres entradas

### Requirement: Entrega de pendientes
`config.yaml` MUST admitir `deliverQueued`, desactivado por defecto.

#### Scenario: Sin indicarlo
- **WHEN** `config.yaml` no define `deliverQueued`
- **THEN** se comporta como desactivado

### Requirement: Retención del historial
`history.retentionDays` en `config.yaml` MUST ser nulo por defecto, y con un número el servidor MUST borrar las entradas más antiguas al arrancar y una vez al día.

#### Scenario: Sin valor
- **WHEN** `retentionDays` no está definido
- **THEN** no se borra nada

#### Scenario: Con un número
- **WHEN** `retentionDays` es 10 y hay una entrada de hace 11 días
- **THEN** al arrancar la entrada se borra y las demás se conservan
