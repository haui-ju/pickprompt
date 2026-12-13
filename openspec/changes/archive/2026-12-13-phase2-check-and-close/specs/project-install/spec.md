# Spec Delta

## ADDED Requirements

### Requirement: Comprobar la instalación
`pickprompt check [carpeta]` MUST verificar que el paquete está en `package.json`, que el layout carga el overlay detrás de una condición de desarrollo y con el puerto de `config.yaml`, que la configuración es válida y que `.gitignore` ignora los archivos locales, e imprimir una línea por comprobación con su resultado. Si alguna falla MUST terminar con código 1.

#### Scenario: Proyecto bien instalado
- **WHEN** se ejecuta `check` tras un `init` correcto
- **THEN** todas las comprobaciones pasan y el código de salida es 0

#### Scenario: Línea sin condición
- **WHEN** el layout carga el overlay sin condición de desarrollo
- **THEN** falla esa comprobación y el código de salida es 1

#### Scenario: Puerto distinto
- **WHEN** el puerto de la línea del layout no es el de `config.yaml`
- **THEN** falla esa comprobación y dice cuál es cada puerto

#### Scenario: Sin instalar
- **WHEN** el proyecto no tiene pickprompt en `package.json`
- **THEN** falla esa comprobación y las demás se muestran igual

### Requirement: Ningún script en producción
`check` MUST fallar si encuentra la referencia al overlay en un build de producción, y MUST ignorar los builds de desarrollo.

#### Scenario: Build limpio
- **WHEN** el build de producción no contiene la referencia al overlay
- **THEN** la comprobación pasa

#### Scenario: Script en el build
- **WHEN** algún archivo del build de producción referencia `/overlay.js` del servidor local
- **THEN** la comprobación falla, nombra el archivo y el código de salida es 1

#### Scenario: Build de desarrollo
- **WHEN** `.next` no tiene `BUILD_ID`
- **THEN** no se considera un build de producción y no se revisa

#### Scenario: Sin build
- **WHEN** no existe ninguna carpeta de build
- **THEN** la comprobación pasa y dice que no había nada que revisar

#### Scenario: Carpeta indicada
- **WHEN** se indica `--build <carpeta>`
- **THEN** esa carpeta se revisa además de las conocidas
