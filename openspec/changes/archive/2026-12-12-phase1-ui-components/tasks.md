# Tasks

## 1. Base

- [x] 1.1 Ampliar F1.27 en `docs/FEATURES.md` con la lista de componentes y añadir el change 2c en `docs/ROADMAP.md`; verificar que la lista coincide con el proposal
- [x] 1.2 Crear la muestra en `project/ui/gallery/` con su comando y los componentes actuales en los dos temas; verificar que se genera y se abre
- [x] 1.3 Añadir los iconos que falten (cerrar, desplegar, copiar) y ampliar `VARIANTS` si una pieza lo pide; verificar con la revisión de tipos

## 2. Acciones y formulario

- [x] 2.1 Completar `Button` (atributos nativos, `size="icon"`, márgenes) y crear `Tooltip`; quitar `IconButton`; verificar con pruebas de teclado, desactivado, nombre accesible y ausencia de `aria-pressed`
- [x] 2.2 Crear `TextInput` y `Checkbox` y corregir el alto de `Field`; verificar con pruebas de valor y de teclado
- [x] 2.3 Crear `SegmentedControl`; verificar con prueba de flechas y opción única

## 3. Contenedores

- [x] 3.1 Crear `Card`, `Collapsible` y `Divider`; verificar con pruebas de contenido y despliegue
- [x] 3.2 Crear el gancho de cierre, `Popover` y `Modal`; verificar `Esc`, clic fuera y dentro, foco de vuelta y ningún oyente al cerrar
- [x] 3.3 Crear `MultiSelect` sobre `Popover` y `Checkbox`; verificar que marcar varias no lo cierra

## 4. Etiquetas y contenido

- [x] 4.1 Crear `Chip`, `Badge`, `StatusDot`, `Pin` y `Kbd`; verificar tonos y variantes con pruebas
- [x] 4.2 Crear `ListItem`, `Table` y `EmptyState`; verificar con pruebas de contenido y pulsación
- [x] 4.3 Crear `CodeBlock` con copiar; verificar el portapapeles y la confirmación

## 5. Avisos y carga

- [x] 5.1 Crear `Toast` y `Spinner`; verificar cierre, acciones y nombre accesible
- [x] 5.2 Crear `Highlight` con sus cinco estados; verificar posición y que no intercepta el ratón

## 6. Panel e integración

- [x] 6.1 Usar `Button`, `Tooltip` y `Highlight` en el panel; verificar que las pruebas actuales de `App` siguen en verde
- [x] 6.2 Actualizar `docs/DESIGN.md` y `project/README.md`; verificar que la tabla de componentes coincide con las carpetas
- [x] 6.3 Comprobación final: tipos, lint, formato, pruebas unitarias y de navegador (incluidos movimiento reducido y CSP estricta), contraste de tonos, `overlay.js` de 15 KB gzip como máximo y revisión de la muestra en los dos temas
