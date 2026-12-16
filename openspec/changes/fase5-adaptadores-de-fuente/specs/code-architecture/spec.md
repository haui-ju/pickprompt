## MODIFIED Requirements

### Requirement: Entradas de los bundles juntas
Los puntos de entrada de los bundles de `ui` (cargador, panel, captura, markdown, pausa, selección y diálogos) MUST estar en `ui/src/entries/`, un archivo por bundle, y `tsup.config.ts` MUST referirse solo a esa carpeta. Los bundles MUST conservar su nombre de archivo generado y su peso: el cargador MUST NOT superar 1946 bytes gzip (nivel 9) y el panel 32448.

#### Scenario: Bundles generados
- **WHEN** se ejecuta `pnpm build`
- **THEN** `ui/dist/` contiene `overlay.js`, `app.js`, `capture.js`, `markdown.js`, `pause.js`, `selection.js` y `dialogs.js`

#### Scenario: Presupuestos de tamaño
- **WHEN** se mide el cargador y el panel con gzip nivel 9
- **THEN** el cargador pesa como máximo 1946 bytes y el panel como máximo 32448
