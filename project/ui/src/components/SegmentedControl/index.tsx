import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';

import { VARIANTS, type Tone } from '../common';
import segmentedControlCss from './SegmentedControl.css';
import { registerStyles } from '../../lib/styles';

registerStyles(segmentedControlCss);

interface Segment {
  value: string;
  label: string;
  content?: ComponentChildren;
}

interface SegmentedControlProps {
  label: string;
  options: Segment[];
  value: string;
  onChange: (value: string) => void;
  tone?: Tone;
}

export const SegmentedControl = ({ label, options, value, onChange, tone = 'brand' }: SegmentedControlProps) => {
  const name = useId();
  return (
    <div class={`segmented ${VARIANTS.tone[tone].className}`} role="radiogroup" aria-label={label}>
      {options.map(option => (
        <label key={option.value} class="segment">
          <input
            type="radio"
            name={name}
            aria-label={option.label}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.content ?? option.label}
        </label>
      ))}
    </div>
  );
};
