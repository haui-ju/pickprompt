import { Notice } from '../../components/Notice';
import { serverStore } from '../store/serverStore';
import { useStore } from '../store/useStore';

export const OriginNotice = () => {
  const origin = useStore(serverStore, state => state.rejectedOrigin);
  if (!origin) return null;
  return (
    <Notice tone="error">
      pickprompt no permite {origin}. Añádelo a origins en .pickprompt/config.yaml y reinicia /pickprompt live.
    </Notice>
  );
};
