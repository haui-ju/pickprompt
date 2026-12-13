# Spec Delta

## MODIFIED Requirements

### Requirement: Inicialización del proyecto
`pickprompt init [carpeta]` MUST insertar en `app/layout.tsx` o `src/app/layout.tsx` una línea que cargue el overlay solo en desarrollo, con el puerto y la condición indicados, MUST escribir `config.yaml` con el puerto y los orígenes si no existe, y MUST ajustar `.gitignore`.

#### Scenario: Primer init
- **WHEN** se ejecuta `pickprompt init` en un proyecto Next con App Router
- **THEN** el layout contiene la línea dentro de `body`, existe `config.yaml` y el comando informa qué archivos cambió

#### Scenario: Condición propia
- **WHEN** se indica una variable de entorno y su valor
- **THEN** la línea carga el overlay solo con ese valor

#### Scenario: Init repetido
- **WHEN** se ejecuta `pickprompt init` por segunda vez
- **THEN** no se modifica ningún archivo y el comando lo dice

#### Scenario: Proyecto no compatible
- **WHEN** no existe un layout compatible o no tiene `body`
- **THEN** no se modifica el layout y el comando muestra la línea para añadirla a mano y termina con error

## ADDED Requirements

### Requirement: Desinstalación
`pickprompt remove` MUST quitar la línea del overlay y las entradas de `.gitignore` que añadió, y MUST NOT borrar `config.yaml` ni otros archivos del usuario.

#### Scenario: Proyecto con pickprompt
- **WHEN** se ejecuta `pickprompt remove` tras un `init`
- **THEN** el layout y `.gitignore` quedan como antes

#### Scenario: Línea cambiada a mano
- **WHEN** la línea del overlay no es la que escribió `init`
- **THEN** no la toca y lo dice
