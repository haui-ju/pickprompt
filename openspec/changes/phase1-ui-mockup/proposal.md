# Proposal

## Why

La interfaz actual es un panel mínimo sin diseño. Antes de construir componentes hay que acordar cómo se ve pickprompt, viendo y ajustando algo real en lugar de describirlo. Implementa F1.26.

## What Changes

- Maqueta HTML sin lógica en `docs/design/mockup.html`, que se abre directamente en el navegador.
- Primero tres direcciones visuales sobre la misma pantalla; el usuario elige una y se itera sobre ella.
- La dirección elegida muestra todos los estados: botón en reposo, resaltado al pasar el cursor, barra de prompt con selector de tipo, enviando, hecho, respuesta, error y sin agente.
- Vistas marcadas como "más adelante": multi-pick e historial.

Fuera de alcance: código en `project/`, `DESIGN.md` y componentes (change 2b) y cualquier funcionamiento real.

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- Solo `docs/design/`. No cambia el comportamiento ni el paquete que instalan los clientes.
