import logoCss from './Logo.css';
import { registerStyles } from '../../lib/styles';

registerStyles(logoCss);

export const Logo = () => <span class="logo-box" dangerouslySetInnerHTML={{ __html: window.__pp?.logo ?? '' }} />;
