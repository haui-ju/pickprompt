# approval-notice Specification

## Purpose

Que la página diga cuando Claude está esperando una aprobación del usuario en el editor, en lugar de parecer colgada.

## Requirements

### Requirement: Aviso de aprobación pendiente
Mientras hay un pedido en curso y Claude espera que el usuario apruebe algo en el editor, el panel MUST dejar de mostrar "trabajando" y MUST mostrar que espera una aprobación, con lo que se pide.

#### Scenario: Edición pendiente de aprobar
- **WHEN** Claude pide permiso para editar `app/page.tsx` durante un pedido
- **THEN** la página muestra que espera tu aprobación en el editor y que se pide editar `app/page.tsx`

#### Scenario: Comando pendiente de aprobar
- **WHEN** Claude pide permiso para ejecutar un comando
- **THEN** la página muestra que espera tu aprobación y la descripción del comando, nunca el comando

### Requirement: El aviso se retira solo
El aviso MUST retirarse cuando Claude sigue trabajando o responde, sin acción del usuario en la página.

#### Scenario: Aprobado
- **WHEN** el usuario aprueba y Claude anuncia su siguiente paso
- **THEN** el aviso desaparece y vuelve el avance normal

#### Scenario: Respuesta
- **WHEN** Claude responde el pedido
- **THEN** no queda ningún aviso de espera

### Requirement: Solo con un pedido en curso
Un aviso de aprobación MUST ignorarse si no hay un pedido en curso o si el servidor no está en marcha, sin molestar a Claude.

#### Scenario: Sin pedido
- **WHEN** llega un aviso de aprobación sin pedido en curso
- **THEN** no cambia nada en la página

#### Scenario: Servidor apagado
- **WHEN** el hook se ejecuta con el servidor apagado
- **THEN** termina sin error y no interrumpe a Claude

### Requirement: Solo avisos de permiso
Solo los avisos que piden una aprobación MUST mostrarse; los demás avisos de Claude Code (por ejemplo, que lleva rato inactivo) MUST ignorarse.

#### Scenario: Aviso de inactividad
- **WHEN** Claude Code envía un aviso que no es de permiso
- **THEN** la página no muestra nada

### Requirement: Registro para comprobar el hook
El registro de hooks MUST anotar el tipo y el texto de los avisos de aprobación, para comprobar qué evento se dispara.

#### Scenario: Comprobar en la app de pruebas
- **WHEN** Claude pide una aprobación con la skill activa
- **THEN** `hooks.log` tiene una línea con el evento y lo que se pide
