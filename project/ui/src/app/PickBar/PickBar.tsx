import { Button } from '../../components/Button';
import { Logo } from '../../components/Logo';
import { formatTarget } from '../../pick/formatTarget';
import { pickStore } from '../store/pickStore';
import { useStore } from '../store/useStore';
import { ThemeButton } from '../ThemeButton';

export const PickBar = () => {
  const picking = useStore(pickStore, state => state.picking);
  const target = useStore(pickStore, state => state.target);
  const togglePick = useStore(pickStore, state => state.togglePick);

  return (
    <div class="row">
      <Button active={picking} onClick={togglePick}>
        <Logo />
        {picking ? 'Cancelar Pick' : 'Pick'}
      </Button>
      <span class="target">{target && formatTarget(target)}</span>
      <ThemeButton />
    </div>
  );
};
