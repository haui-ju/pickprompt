# Spec Delta

## MODIFIED Requirements

### Requirement: Entrega del bundle del overlay
El servidor MUST servir el cargador en `/overlay.js` y el panel en `/app.js` por rutas públicas que no exijan token, y ninguno MUST contener el token de la sesión. El cargador lleva el atajo de Pick configurado.

#### Scenario: Descarga del overlay
- **WHEN** una página local pide `/overlay.js` sin token
- **THEN** el servidor lo entrega con el tipo de contenido de JavaScript

#### Scenario: Descarga del panel
- **WHEN** el cargador pide `/app.js`
- **THEN** el servidor lo entrega sin el token
