import { registerStyles } from '../../lib/styles';
import controlCss from './control.css';
import surfaceCss from './surface.css';
import variantCss from './variants.css';

registerStyles(variantCss);
registerStyles(surfaceCss);
registerStyles(controlCss);

export { lookClass } from './lookClass';
export { useDismiss } from './useDismiss';
export { VARIANTS, type Tone, type ToneStyle, type Variant } from './variants';
