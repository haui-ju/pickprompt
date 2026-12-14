# markdown-copy Specification

## Purpose

TBD - created by archiving change fase4-copiar-como-markdown. Update Purpose after archive.

## Requirements

### Requirement: Copiar el contexto como markdown
El compositor MUST tener un botón «Copiar como markdown» que copie al portapapeles el elemento, su selector, la selección si la hay, el mensaje escrito y los logs adjuntos.

#### Scenario: Copiar un pick con mensaje
- **WHEN** el usuario escribe «más grande» sobre un botón y pulsa «Copiar como markdown»
- **THEN** el portapapeles contiene un `## Pedido` con el elemento, su selector y el mensaje «más grande»

#### Scenario: Con selección de texto
- **WHEN** el pick es un fragmento de texto
- **THEN** el markdown incluye el fragmento entre comillas

#### Scenario: Con logs adjuntos
- **WHEN** los logs están activados con un prefijo
- **THEN** el markdown incluye una sección `### Logs` con solo los mensajes filtrados

### Requirement: Aviso de copiado
Tras copiar MUST aparecer un toast «Copiado como markdown» con una vista previa que se cierra solo; si no se pudo copiar, el toast MUST decirlo.

#### Scenario: Copiado correcto
- **WHEN** se copia el markdown
- **THEN** aparece «Copiado como markdown» y desaparece sin intervención

#### Scenario: Portapapeles no disponible
- **WHEN** el navegador rechaza escribir en el portapapeles
- **THEN** el toast dice «No se pudo copiar»

### Requirement: Copiar no envía
Copiar MUST NOT enviar el pedido ni cerrar el compositor.

#### Scenario: Seguir editando
- **WHEN** el usuario copia como markdown
- **THEN** el compositor sigue abierto con su texto
