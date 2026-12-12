const LIGHT = `--pp-bg: #ffffff; --pp-surface: #ffffff; --pp-raised: #f4f4f5; --pp-border: #e4e4e7; --pp-text: #0a0a0a;
  --pp-muted: #71717a; --pp-accent: #7c3aed; --pp-soft: rgba(124,58,237,.1); --pp-glow: rgba(124,58,237,.28);
  --pp-shadow: 0 16px 40px rgba(0,0,0,.14), 0 2px 8px rgba(0,0,0,.08);`;

const DARK = `--pp-bg: #0a0a0a; --pp-surface: #111111; --pp-raised: #1a1a1a; --pp-border: #2a2a2a; --pp-text: #ededed;
  --pp-muted: #8f8f8f; --pp-accent: #a78bfa; --pp-soft: rgba(139,92,246,.12); --pp-glow: rgba(139,92,246,.35);
  --pp-shadow: 0 16px 40px rgba(0,0,0,.45), 0 2px 8px rgba(0,0,0,.35);`;

export const TOKENS = `
:host { all: initial; }
:host { --pp-grad: linear-gradient(135deg, #3b82f6 0%, #7c3aed 36%, #d946ef 68%, #fb7185 100%); --pp-on-grad: #ffffff;
  --pp-ok: #22c55e; --pp-warn: #f59e0b; --pp-error: #ef4444; ${LIGHT} }
@media (prefers-color-scheme: dark) { :host { ${DARK} } }
:host([data-theme='light']) { ${LIGHT} }
:host([data-theme='dark']) { ${DARK} }
`;
