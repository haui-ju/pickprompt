# Proposal

## Why

La prueba manual del MVP 2 mostró que el panel no recibe actividad en casi ningún pedido: el hook ignora los comandos Bash sin `description` (la mayoría de los que lanza Claude con `cat`, `sed` o `python3`), y cuando un pedido se delega a un subagente (F2.28) no llega nada durante todo su trabajo, porque los hooks de la skill no se disparan dentro del subagente. Implementa F2.33.

## What Changes

- Un comando Bash sin `description` se muestra con el comando recortado en vez de ignorarse; los de `pickprompt` se siguen ignorando.
- Al lanzar un subagente (`Agent`) el panel muestra "Subagente (modelo): descripción" hasta que Claude sigue con otra acción o responde.

Fuera de alcance: actividad de las herramientas internas del subagente (no se puede recibir).

## Capabilities

### Modified Capabilities
- `live-activity`: comandos sin descripción y subagentes.

## Impact

- `cli` (`toActivity`, esquema del hook), `skills` (`SKILL.md`, matcher), `docs/`. Sin dependencias nuevas ni cambios en `server` ni `ui`.
