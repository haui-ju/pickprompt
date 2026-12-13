# source-location Specification

## Purpose

Decir en qué archivo, línea y componente del proyecto está un elemento elegido en la página, con la precisión que el framework y el compilador permitan, sin afirmar nada que no se haya comprobado.

## Requirements

### Requirement: Componente propio más cercano
En una app React en desarrollo, la ubicación MUST ser la del componente del proyecto más cercano al elemento, saltando los de librerías.

#### Scenario: Botón de una librería
- **WHEN** el usuario elige un botón que dibuja una librería de `node_modules`
- **THEN** la ubicación es la línea del proyecto que usa ese componente

#### Scenario: React 18 y React 19
- **WHEN** la app usa React 18 o React 19
- **THEN** se obtienen el archivo y la línea

#### Scenario: Componente de servidor
- **WHEN** el elemento lo dibuja un componente de servidor de Next
- **THEN** se obtienen el archivo y la línea

### Requirement: Precisión declarada
La ubicación MUST indicar si tiene línea, solo archivo o solo nombre de componente, y MUST NOT incluir un archivo que no exista en el proyecto.

#### Scenario: Archivo ambiguo
- **WHEN** más de un archivo del proyecto coincide con la posición
- **THEN** no se afirma ninguno y queda el nombre del componente

### Requirement: Sin ubicación no se bloquea nada
Si no se puede saber la ubicación, el usuario MUST poder enviar igual, y la búsqueda MUST NOT retrasar la selección del elemento.

#### Scenario: Página sin framework
- **WHEN** el usuario elige un elemento de una página sin React
- **THEN** el panel muestra el selector y el envío funciona

#### Scenario: La búsqueda tarda
- **WHEN** la ubicación no llega a tiempo
- **THEN** el envío sale sin ella

### Requirement: La ubicación se ve y llega al agente
El panel MUST mostrar el archivo y la línea tras elegir el elemento, y el evento que recibe el agente MUST incluirlos.

#### Scenario: Elemento localizado
- **WHEN** el usuario elige un elemento con ubicación conocida
- **THEN** el panel la muestra y el evento del agente la contiene

### Requirement: Solo lectura local
Para localizar, el servidor MUST abrir únicamente archivos dentro del proyecto y direcciones locales permitidas, y MUST NOT hacer peticiones externas.

#### Scenario: Archivo fuera del proyecto
- **WHEN** el navegador pide localizar una posición en un archivo fuera del proyecto
- **THEN** el servidor no lo lee

#### Scenario: Dirección externa
- **WHEN** la posición apunta a una dirección que no es local
- **THEN** el servidor no la pide
