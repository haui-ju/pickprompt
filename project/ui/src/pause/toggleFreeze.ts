const FREEZE_CSS = '*,*::before,*::after{animation-play-state:paused!important}';

const sheet = new CSSStyleSheet();
sheet.replaceSync(FREEZE_CSS);

let frozen: Animation[] = [];

const isPage = (animation: Animation) => {
  const target = animation.effect && 'target' in animation.effect ? (animation.effect.target as Node | null) : null;
  return target?.getRootNode() === document;
};

/** Pauses (or resumes) every CSS animation and transition of the page, including those that start later; returns whether it is now paused. */
export const toggleFreeze = (doc: Document) => {
  if (doc.adoptedStyleSheets.includes(sheet)) {
    frozen.forEach(animation => animation.play());
    frozen = [];
    doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter(item => item !== sheet);
    return false;
  }
  frozen = doc.getAnimations().filter(animation => animation.playState === 'running' && isPage(animation));
  frozen.forEach(animation => animation.pause());
  doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
  return true;
};
