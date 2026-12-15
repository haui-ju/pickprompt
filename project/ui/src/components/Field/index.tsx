import { useLayoutEffect, useRef } from 'preact/hooks';
import fieldCss from './Field.css';
import { registerStyles } from '../../lib/styles';

registerStyles(fieldCss);

const FIELD_MAX_HEIGHT = 128;

interface FieldProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  autoFocus?: boolean;
}

export const Field = ({ value, placeholder, onChange, onSubmit, autoFocus }: FieldProps) => {
  const area = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const element = area.current;
    if (!element) return;
    element.style.maxHeight = `${FIELD_MAX_HEIGHT}px`;
    element.style.height = 'auto';
    const border = element.offsetHeight - element.clientHeight;
    const height = element.scrollHeight + border;
    element.style.height = `${Math.min(height, FIELD_MAX_HEIGHT)}px`;
    element.style.overflowY = height > FIELD_MAX_HEIGHT ? 'auto' : 'hidden';
  }, [value]);

  useLayoutEffect(() => {
    if (autoFocus) area.current?.focus();
  }, []);

  const submitOnEnter = (event: KeyboardEvent) => {
    if (!onSubmit || event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    onSubmit();
  };

  return (
    <textarea
      ref={area}
      class="control field"
      rows={1}
      aria-label={placeholder}
      placeholder={placeholder}
      value={value}
      onKeyDown={submitOnEnter}
      onInput={event => onChange((event.target as HTMLTextAreaElement).value)}
    />
  );
};
