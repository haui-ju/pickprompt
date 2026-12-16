## Why

No se puede publicar ni instalar desde npm: todos los paquetes son privados y en versión 0.0.0. El README todavía dice «fase 0».

## What Changes

- README, protocolo de eventos, guía de instalación y de atajos al día.
- Publicación en npm ya compilado, con versión fija y hash de integridad, con Changesets y GitHub Actions.
- Instalación limpia desde npm en un segundo proyecto, fuera de Rupert.

Features: F5.5, F5.6, F5.7.

Orden: 6 de 6, el último. Después de `fase5-validacion-final`.

## Capabilities

### New Capabilities

- `release`: versiones y publicación.

### Modified Capabilities

- `project-install`: instalar desde npm sin compilar ni autorizar scripts.

## Impact

`package.json` de los paquetes, `.changeset/`, `.github/workflows/`, README, INSTALL y `docs/`.

## Por decidir antes de las specs

- Nombre del paquete y cuenta de npm.
- La publicación la lanzas tú: es irreversible y requiere git y tus credenciales.
- Segundo proyecto para la instalación limpia.
