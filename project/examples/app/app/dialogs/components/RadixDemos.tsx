'use client';

import * as Dialog from '@radix-ui/react-dialog';

export const RadixDemos = () => (
  <section className="flex gap-3">
    <Dialog.Root>
      <Dialog.Trigger id="open-radix-dialog" className="rounded border px-4 py-2">
        Radix Dialog
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content
          data-testid="content"
          aria-describedby={undefined}
          className="fixed top-20 left-20 flex flex-col gap-3 rounded bg-white p-6"
        >
          <Dialog.Title>Radix</Dialog.Title>
          <input data-testid="field" className="border p-2" aria-label="Nombre" />
          <p data-testid="target">Texto dentro del diálogo de Radix</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  </section>
);
