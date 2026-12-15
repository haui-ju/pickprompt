import type { ComponentChildren } from 'preact';

import { Checkbox } from '../Checkbox';
import { Popover } from '../Popover';
import multiSelectCss from './MultiSelect.css';
import { registerStyles } from '../../lib/styles';

registerStyles(multiSelectCss);

interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  label: string;
  options: MultiSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  children: ComponentChildren;
}

export const MultiSelect = ({ label, options, selected, onChange, children }: MultiSelectProps) => {
  const toggle = (value: string, checked: boolean) =>
    onChange(checked ? [...selected, value] : selected.filter(item => item !== value));
  return (
    <Popover label={label} trigger={children}>
      <div class="multi-select">
        {options.map(option => (
          <Checkbox
            key={option.value}
            checked={selected.includes(option.value)}
            onChange={checked => toggle(option.value, checked)}
          >
            {option.label}
          </Checkbox>
        ))}
      </div>
    </Popover>
  );
};
