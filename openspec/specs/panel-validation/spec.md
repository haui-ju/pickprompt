# panel-validation Specification

## Purpose

TBD - created by archiving change fase4-validacion-con-playwright. Update Purpose after archive.

## Requirements

### Requirement: Marca del área efímera
La marca del área dibujada MUST mostrarse solo mientras se dibuja o se redacta el pedido.

#### Scenario: Enviar un pedido de área
- **WHEN** el usuario envía el pedido de un área
- **THEN** la marca de dibujo desaparece

#### Scenario: Cancelar con Esc
- **WHEN** el usuario pulsa Esc durante el dibujo o la redacción
- **THEN** no queda ninguna marca en pantalla

### Requirement: Progreso junto al objetivo
La tarjeta de progreso de un pedido MUST colocarse junto al elemento o área elegidos; solo los toasts van arriba a la izquierda.

#### Scenario: Pedido de área en curso
- **WHEN** un pedido de área está en proceso
- **THEN** la tarjeta aparece cerca del área y las marcas de estado usan el rectángulo del área

### Requirement: Modos de selección aíslan la página
Mientras Pick o Área estén activos, la página MUST NOT recibir clics, menú contextual, pulsaciones ni eventos de hover.

#### Scenario: Hover y clic en modo área
- **WHEN** el modo área está activo y el usuario mueve el ratón o hace clic sobre la página
- **THEN** los oyentes de la página no se disparan

### Requirement: Estado coherente de la barra
El botón Pick MUST NOT mostrarse activo cuando el modo vigente es Área.

#### Scenario: Área activa
- **WHEN** el usuario activa Área
- **THEN** solo «Área» queda con `aria-pressed=true`

### Requirement: Tooltip largo legible
El tooltip con contenido largo MUST abrirse debajo del botón cuando quepa, ser ancho, tener scroll discreto y permanecer abierto mientras el ratón está sobre él.

#### Scenario: Mover el ratón al tooltip
- **WHEN** el usuario pasa el ratón del botón al tooltip
- **THEN** el tooltip sigue visible y puede desplazarse

### Requirement: Un solo toast
Un toast nuevo MUST reemplazar al que siga visible.

#### Scenario: Pausar y reanudar seguidos
- **WHEN** el usuario pausa y reanuda las animaciones en menos de 2 s
- **THEN** solo se ve «Animaciones reanudadas»
