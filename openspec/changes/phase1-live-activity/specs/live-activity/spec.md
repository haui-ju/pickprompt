# Spec Delta

## Purpose
Mostrar en el panel qué hace Claude mientras atiende un pedido, sin gastar tokens y sin salir de la máquina.

## ADDED Requirements

### Requirement: Actividad mientras hay un pedido
El sistema MUST mostrar en el panel las lecturas, búsquedas y ediciones de Claude mientras haya un pedido sin responder, enviando la acción y el nombre del archivo o el patrón, o la descripción en el caso de un comando, y MUST NOT enviar el contenido de los archivos.

#### Scenario: Claude lee un archivo
- **WHEN** Claude lee un archivo mientras atiende un pedido
- **THEN** el panel muestra que lo está leyendo

#### Scenario: Sin pedido pendiente
- **WHEN** Claude usa una herramienta y no hay ningún pedido pendiente
- **THEN** no se muestra nada

### Requirement: No estorbar a Claude
El comando de actividad MUST terminar sin error y sin escribir en la salida, aunque no haya servidor o la entrada no sea válida.

#### Scenario: Servidor apagado
- **WHEN** el hook se ejecuta sin servidor en marcha
- **THEN** el comando termina con código 0 y sin salida
