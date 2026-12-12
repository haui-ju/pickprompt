## 1. Instalación por prompt (F0.9)

- [x] 1.1 Crear `INSTALL.md` con la instalación y las instrucciones para agentes, y enlazarlo desde `README.md`, que lista los comandos `init`, `live` y `stop`. Verificación: los comandos coinciden con `project/skills/pickprompt/`.
- [x] 1.2 Poner al día la sección de instalación de `docs/SOLUTIONS.md` y el estado y la estructura de `README.md`. Verificación: no quedan comandos ni rutas que no existan.

## 2. Verificación en la app de prueba (R9)

- [x] 2.1 Con el commit y push hechos y `temp-pruebas-pickpropmt` restaurada sin pickprompt, pegar el prompt en una sesión nueva. Verificación: se cumple el escenario "Proyecto sin pickprompt" sin pasos manuales.
- [ ] 2.2 En una sesión nueva, `/pickprompt live`, un envío "di hola" desde el navegador y `/pickprompt stop`. Verificación: respuesta y marca visibles, y `stats` sin eventos perdidos.

## 3. Cierre de la fase 0 (F0.12)

- [ ] 3.1 Consolidar `docs/PHASE0-FINDINGS.md` con una tabla de R1 a R9 (veredicto y evidencia), la latencia, los límites aceptados y la decisión de continuar. Verificación: los nueve riesgos tienen veredicto y evidencia.
