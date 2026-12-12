export const Divider = ({ orientation = 'horizontal' }: { orientation?: 'horizontal' | 'vertical' }) => (
  <hr class={`divider divider-${orientation}`} aria-orientation={orientation} />
);
