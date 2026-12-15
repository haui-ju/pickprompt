import { useRef } from 'preact/hooks';

import { attachFiles } from '../../global-store/composer/attachFiles';
import { captureTarget } from '../../global-store/composer/captureTarget';
import { IconAction } from '../../components/IconAction';

export const AttachButtons = () => {
  const input = useRef<HTMLInputElement>(null);

  const pick = ({ currentTarget }: Event & { currentTarget: HTMLInputElement }) => {
    void attachFiles([...(currentTarget.files ?? [])]);
    currentTarget.value = '';
  };

  return (
    <>
      <input type="file" multiple hidden ref={input} onChange={pick} />
      <IconAction label="Adjuntar" icon="attach" onClick={() => input.current?.click()} />
      <IconAction label="Capturar" icon="camera" onClick={captureTarget} />
    </>
  );
};
