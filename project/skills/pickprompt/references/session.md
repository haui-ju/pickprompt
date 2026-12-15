# Dónde está la sesión

Comprueba que la carpeta actual tiene `.pickprompt/`. Si la tiene, vuelve al archivo que te trajo aquí y sigue.

Si no, búscala hacia abajo: `find . -maxdepth 4 -name .pickprompt -type d -not -path '*/node_modules/*'`. No ejecutes ningún comando de pickprompt desde esta carpeta, porque pnpm no encuentra el binario fuera de la app.

| Resultado | Qué hacer |
| --- | --- |
| Uno | Di en qué carpeta está y pide al usuario que abra la sesión de Claude Code allí |
| Varios | Lista las rutas y pide elegir en cuál abrirla |
| Ninguno | Di que falta `/pickprompt init` |
