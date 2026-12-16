## ADDED Requirements

### Requirement: Ubicación en Vue, Svelte y Angular
En desarrollo, la ubicación MUST resolverse también en Vue y Nuxt (archivo del componente del proyecto), Svelte y SvelteKit (archivo y línea) y Angular (archivo del componente). MUST NOT declarar una línea que el framework no dé para el elemento.

#### Scenario: Botón en un componente Vue
- **WHEN** el usuario elige un botón dibujado por `SaveButton.vue`
- **THEN** la ubicación es ese archivo, con precisión de archivo

#### Scenario: Botón en un componente Svelte
- **WHEN** el usuario elige un botón dibujado por `SaveButton.svelte`
- **THEN** la ubicación es ese archivo y la línea del botón

#### Scenario: Componente Angular
- **WHEN** el usuario elige un elemento de la plantilla de un componente Angular
- **THEN** la ubicación es el archivo del componente, con precisión de archivo

#### Scenario: Componente de una librería
- **WHEN** el componente más cercano es de `node_modules`
- **THEN** la ubicación es la del componente del proyecto que lo usa

### Requirement: Marcado al compilar
El paquete MUST ofrecer un plugin de Vite opcional, `pickprompt/vite`, que escriba en cada elemento HTML de los archivos JSX, TSX y Vue del proyecto su archivo, línea y columna. MUST actuar solo en el servidor de desarrollo y MUST NOT tocar `node_modules`. Cuando el elemento elegido tiene la marca, su posición MUST usarse antes que la de cualquier adaptador.

#### Scenario: Elemento marcado
- **WHEN** la app usa el plugin y el usuario elige un elemento de un archivo del proyecto
- **THEN** la ubicación es la línea exacta donde está escrito ese elemento

#### Scenario: Elemento sin marca
- **WHEN** el elemento lo dibuja una librería
- **THEN** la ubicación la resuelve el adaptador de su framework

#### Scenario: Build de producción
- **WHEN** se construye la app con el plugin configurado
- **THEN** ningún elemento lleva la marca
