# Proposal

## Why

Para dar feedback sobre una parte de un texto (una palabra, una frase) hoy hay que señalar todo el elemento y describir el fragmento a mano. Implementa F4.1 y abre el campo `selection` del protocolo, que reutilizará la selección de área (F4.2).

## What Changes

- En Pick, arrastrar sobre un texto lo selecciona: el pick lleva el fragmento exacto y el elemento que lo contiene.
- El fragmento se marca en la página con un subrayado suave; el compositor muestra la etiqueta `texto` y la cita.
- El evento trae `element.selection = { kind: "text", text }`; la skill lo documenta.
- La lectura de la selección vive en un bundle aparte que se descarga la primera vez que se arrastra, para respetar el límite del panel.

## Capabilities

### New Capabilities
- `text-selection`

## Impact

- `common` (esquema `selection`), `ui` (startPick, bundle `selection`, marca y etiqueta), `skills`, pruebas, `docs/`.
