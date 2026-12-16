# Instalar pickprompt

Requisitos: una app web (Next, Vite, Nuxt, SvelteKit, Astro, Angular, React Router, Remix, Qwik, SolidStart, Gatsby, Create React App, Vue CLI, webpack, Parcel o HTML plano) y Claude Code. Sirve con pnpm, npm, yarn o bun, pero pnpm debe estar instalado en la máquina porque el paquete se compila con él. En un monorepo, abre la sesión de Claude Code dentro de la carpeta de la app, no en la raíz del repo. `pickprompt detect` dice qué reconoce; en lo que no reconoce, `pickprompt init` imprime la línea para añadirla a mano. El archivo y la línea del elemento se resuelven solos en React y Svelte, y el archivo en Vue, Nuxt y Angular. Con Vite se puede tener además la línea exacta con el plugin opcional `pickprompt/vite` (`plugins: [pickprompt(), …]`, solo en desarrollo).

## Para personas

En Claude Code, dentro de tu proyecto:

> Instala pickprompt desde github.com/haui-ju/pickprompt en este proyecto y déjalo listo.

O a mano, instalando la skill y ejecutando `/pickprompt init` en una sesión nueva:

```bash
npx skills add haui-ju/pickprompt --skill pickprompt -a claude-code
```

Para usar otro agente en lugar de Claude Code, mira [docs/PROTOCOL.md](docs/PROTOCOL.md).

## Instrucciones para agentes

Si te piden instalar pickprompt en un proyecto:

1. Comprueba que es una app web y que `pnpm --version` responde. Si es yarn con Plug'n'Play o no hay pnpm, explica el motivo y no cambies nada.
2. Desde la raíz de la app, instala la skill: `npx -y skills add haui-ju/pickprompt --skill pickprompt -a claude-code -y`. Si los permisos de la sesión bloquean este comando, no lo intentes de otra forma: pide al usuario que lo ejecute y sigue cuando lo haya hecho.
3. Lee `.claude/skills/pickprompt/references/init.md` y sigue sus pasos. Su primer paso, preguntar y esperar el "sí" del usuario, es obligatorio aunque te haya pedido instalar. Lee el archivo: la skill recién instalada puede no estar disponible como comando hasta abrir otra sesión.
4. Si el proyecto ya tenía `pickprompt`, instálalo de nuevo igualmente: puede ser una versión antigua. Antes cierra su `pickprompt serve` si está en marcha, o se seguiría usando la versión vieja.
5. No hagas commits ni push.
