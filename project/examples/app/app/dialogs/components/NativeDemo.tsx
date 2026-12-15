'use client';

import { useRef } from 'react';

export const NativeDemo = () => {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section>
      <button id="open-native-dialog" className="rounded border px-4 py-2" onClick={() => dialog.current?.showModal()}>
        dialog nativo
      </button>
      <dialog ref={dialog} data-testid="content" className="m-auto rounded p-6">
        <p data-testid="target">Texto dentro del diálogo nativo</p>
        <input data-testid="field" className="border p-2" aria-label="Nombre" />
      </dialog>
    </section>
  );
};
