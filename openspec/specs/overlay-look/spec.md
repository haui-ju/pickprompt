# overlay-look Specification

## Purpose

TBD - created by archiving change fase4-atajos-y-temas. Update Purpose after archive.

## Requirements

### Requirement: Preset de look de Rupert
Con `look: rupert` en `.pickprompt/config.yaml` el panel MUST usar la paleta del preset de Rupert; sin `look` o con `default` MUST mantener la paleta actual.

#### Scenario: Look rupert
- **WHEN** el servidor arranca con `look: rupert`
- **THEN** el handshake entrega el CSS del preset y el panel cambia su color de acento

### Requirement: Tema propio por variables CSS
Si existe `.pickprompt/theme.css`, su contenido MUST aplicarse al panel después de los tokens, de modo que pueda redefinir cualquier `--pickprompt-*`; MUST ignorarse lo que pase de 20 KB.

#### Scenario: Acento propio
- **WHEN** `theme.css` define `:host { --pickprompt-accent: #ff0000 }`
- **THEN** el acento del panel es rojo

#### Scenario: Sin archivo
- **WHEN** no existe `theme.css`
- **THEN** el panel conserva su look

### Requirement: Look inválido
Un valor de `look` desconocido MUST rechazarse al leer la configuración con un mensaje claro.

#### Scenario: look desconocido
- **WHEN** `config.yaml` dice `look: neón`
- **THEN** el servidor falla al arrancar con un error de configuración
