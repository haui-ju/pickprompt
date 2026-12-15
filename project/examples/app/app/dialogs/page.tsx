import { MuiDemos } from './components/MuiDemos';
import { NativeDemo } from './components/NativeDemo';
import { RadixDemos } from './components/RadixDemos';
import { ShadcnDemos } from './components/ShadcnDemos';

export default function DialogsPage() {
  return (
    <main className="flex flex-col gap-8 p-10">
      <h1 className="text-2xl font-semibold">Diálogos y popovers</h1>
      <MuiDemos />
      <RadixDemos />
      <ShadcnDemos />
      <NativeDemo />
    </main>
  );
}
