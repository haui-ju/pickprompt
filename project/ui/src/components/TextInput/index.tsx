import textInputCss from './TextInput.css';
import { registerStyles } from '../../lib/styles';

registerStyles(textInputCss);

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const TextInput = ({ label, value, onChange, placeholder }: TextInputProps) => (
  <input
    type="text"
    class="control text-input"
    aria-label={label}
    placeholder={placeholder}
    value={value}
    onInput={event => onChange((event.target as HTMLInputElement).value)}
  />
);
