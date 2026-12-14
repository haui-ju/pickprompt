import type { Look } from '@pickprompt/common/look';

const RUPERT = `:host {
  --pickprompt-accent: light-dark(#0e7c66, #2dd4bf);
  --pickprompt-accent-soft: light-dark(rgba(14, 124, 102, 0.12), rgba(45, 212, 191, 0.14));
  --pickprompt-glow: light-dark(rgba(14, 124, 102, 0.32), rgba(45, 212, 191, 0.38));
  --pickprompt-brand-text: light-dark(#0e7c66, #5eead4);
  --pickprompt-gradient: linear-gradient(135deg, #0e7c66, #2dd4bf);
  --pickprompt-brand-solid: linear-gradient(135deg, #0e7c66, #14a68a);
}
`;

export const LOOK_CSS: Record<Look, string> = { default: '', rupert: RUPERT };
