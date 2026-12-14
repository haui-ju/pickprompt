# animation-pause Specification

## Purpose

TBD - created by archiving change fase4-pausar-animaciones. Update Purpose after archive.

## Requirements

### Requirement: Pausar y reanudar animaciones
El botón del dock MUST alternar entre pausar y reanudar las animaciones y transiciones CSS de la página, y mostrar su estado (`on` y el icono de reanudar mientras esté en pausa).

#### Scenario: Pausar una animación en curso
- **WHEN** el usuario pulsa «Pausar animaciones» con una animación corriendo
- **THEN** la animación deja de avanzar y el botón pasa a «Reanudar animaciones»

#### Scenario: Reanudar
- **WHEN** el usuario pulsa «Reanudar animaciones»
- **THEN** la animación continúa desde donde quedó

### Requirement: Animaciones que empiezan en pausa
Mientras esté pausado, las animaciones que arranquen MUST quedar quietas.

#### Scenario: Animación nueva durante la pausa
- **WHEN** la página inicia una animación estando en pausa
- **THEN** la animación no avanza

### Requirement: Aviso breve
Al pausar o reanudar MUST aparecer un toast con «Animaciones en pausa» o «Animaciones reanudadas» que se cierra solo.

#### Scenario: Toast al pausar
- **WHEN** el usuario pausa las animaciones
- **THEN** aparece el toast «Animaciones en pausa» y desaparece sin intervención

### Requirement: El panel no se congela
Las animaciones del propio panel de pickprompt MUST NOT pausarse.

#### Scenario: Panel con animación
- **WHEN** las animaciones están en pausa
- **THEN** las animaciones dentro del panel siguen corriendo
