# Spec Delta

## ADDED Requirements

### Requirement: Tooltips dentro de la ventana
Los tooltips MUST quedar pegados a su botón y dentro de la ventana, sin cortarse con el panel que los contiene.

#### Scenario: Botón en el borde de un panel
- **WHEN** el usuario pasa el cursor sobre un botón junto al borde de un panel
- **THEN** el tooltip aparece centrado sobre el botón y completo dentro de la ventana

### Requirement: Ojo de pines tachado
El botón de pines MUST mostrarse tachado, sin fondo de activo, cuando los pines están ocultos.

#### Scenario: Ocultar pines
- **WHEN** el usuario oculta los pines
- **THEN** el icono del ojo se ve tachado y el botón conserva el aspecto de un botón inactivo

### Requirement: Nombres largos de adjuntos
El nombre de un adjunto que no cabe MUST cortarse con puntos suspensivos sin salirse del compositor.

#### Scenario: Adjuntar un archivo de nombre largo
- **WHEN** el usuario adjunta un archivo de nombre muy largo
- **THEN** el chip muestra el nombre cortado con "…" dentro del compositor

### Requirement: Ventana de respuesta alta y movible
La ventana de respuesta MUST ser alta, movible con su asa y mantenerse dentro de la pantalla.

#### Scenario: Mover la respuesta
- **WHEN** el usuario arrastra el asa de la ventana de respuesta
- **THEN** la ventana se mueve sin salirse de la pantalla

### Requirement: Teclado aislado de la página
Las teclas pulsadas dentro del panel MUST NOT llegar a los atajos de la página.

#### Scenario: Flechas en un campo del panel
- **WHEN** el usuario pulsa flechas mientras escribe en un campo del panel
- **THEN** la página no reacciona y el pick se conserva

### Requirement: Tarjeta de avance con respuesta abierta
La tarjeta de avance MUST seguir visible mientras un pedido esté corriendo aunque haya una respuesta abierta.

#### Scenario: Cola con respuesta del primer pedido abierta
- **WHEN** termina el primer pedido de una cola y su respuesta se abre mientras el segundo corre
- **THEN** la tarjeta de avance del segundo sigue visible
