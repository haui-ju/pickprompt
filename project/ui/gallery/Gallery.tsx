import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';

import { Badge } from '../src/components/Badge';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { DraggablePopup } from '../src/components/DraggablePopup';
import { Checkbox } from '../src/components/Checkbox';
import { Chip } from '../src/components/Chip';
import { CodeBlock } from '../src/components/CodeBlock';
import { Collapsible } from '../src/components/Collapsible';
import { VARIANTS, type Tone, type Variant } from '../src/components/common';
import { Divider } from '../src/components/Divider';
import { EmptyState } from '../src/components/EmptyState';
import { Field } from '../src/components/Field';
import { Highlight } from '../src/components/Highlight';
import { Icon } from '../src/components/Icon';
import { Kbd } from '../src/components/Kbd';
import { ListItem } from '../src/components/ListItem';
import { Logo } from '../src/components/Logo';
import { Modal } from '../src/components/Modal';
import { MultiSelect } from '../src/components/MultiSelect';
import { Notice } from '../src/components/Notice';
import { Pin } from '../src/components/Pin';
import { Popover } from '../src/components/Popover';
import { SegmentedControl } from '../src/components/SegmentedControl';
import { Spinner } from '../src/components/Spinner';
import { StatusDot } from '../src/components/StatusDot';
import { Table } from '../src/components/Table';
import { TextInput } from '../src/components/TextInput';
import { Toast } from '../src/components/Toast';
import { Tooltip } from '../src/components/Tooltip';

const TONE_NAMES = Object.keys(VARIANTS.tone) as Tone[];
const VARIANT_NAMES = Object.keys(VARIANTS.style) as Variant[];
const POSITIONS = [
  { value: 'top', label: 'Arriba' },
  { value: 'bottom', label: 'Abajo' },
  { value: 'left', label: 'Izquierda' },
];
const TYPES = [
  { value: 'style', label: 'Estilos' },
  { value: 'text', label: 'Texto' },
];

const Section = ({ title, children }: { title: string; children: ComponentChildren }) => (
  <section class="gallery-section">
    <h2>{title}</h2>
    <div class="gallery-row">{children}</div>
  </section>
);

export const Gallery = () => {
  const [position, setPosition] = useState('top');
  const [checked, setChecked] = useState(true);
  const [selected, setSelected] = useState(['style']);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);

  return (
    <main class="gallery">
      <Section title="Button">
        <div class="gallery-grid">
          {TONE_NAMES.flatMap(tone =>
            VARIANT_NAMES.map(variant => (
              <Button key={`${tone}-${variant}`} tone={tone} variant={variant}>
                {variant}
              </Button>
            )),
          )}
        </div>
        <Button active>
          <Logo /> Pick
        </Button>
        <Tooltip text="Enviar">
          <Button size="icon" variant="solid" tone="brand" aria-label="Enviar">
            <Icon name="send" />
          </Button>
        </Tooltip>
      </Section>
      <Section title="Formulario">
        <SegmentedControl label="Posición" options={POSITIONS} value={position} onChange={setPosition} />
        <Field value={text} placeholder="¿Qué quieres cambiar?" onChange={setText} onSubmit={() => setText('')} />
        <TextInput label="Buscar" placeholder="Buscar" value={search} onChange={setSearch} />
        <Checkbox checked={checked} onChange={setChecked}>
          Recordar
        </Checkbox>
        <MultiSelect label="Tipos" options={TYPES} selected={selected} onChange={setSelected}>
          Tipos · {selected.length}
          <Icon name="chevron" />
        </MultiSelect>
      </Section>
      <Section title="Contenedores">
        <Card header="Card">Contenido de la tarjeta</Card>
        <DraggablePopup class="surface" header={<strong>Popup arrastrable</strong>}>
          Contenido del popup
        </DraggablePopup>
        <Popover label="Ayuda" trigger="Abrir popover">
          Contenido del popover
        </Popover>
        <Button onClick={() => setModal(true)}>Abrir diálogo</Button>
        <Modal open={modal} title="Atajos" onClose={() => setModal(false)}>
          <ListItem trailing={<Kbd>Alt + P</Kbd>}>Encender Pick</ListItem>
        </Modal>
        <Collapsible title="Pasos">Leyendo app/page.tsx</Collapsible>
      </Section>
      <Section title="Avisos y carga">
        {TONE_NAMES.map(tone => (
          <Notice key={tone} tone={tone}>
            Aviso {tone}
          </Notice>
        ))}
        <div class="gallery-frame">
          <Toast title="Pedido interrumpido" actions={<Button>Reintentar</Button>} onClose={() => undefined}>
            Se perdió la escucha.
          </Toast>
        </div>
        <Spinner />
        <Spinner size="large" />
      </Section>
      <Section title="Highlight">
        {(['hover', 'loading', 'done', 'error', 'insert', 'aside'] as const).map(state => (
          <div key={state} class="gallery-frame gallery-target">
            <button type="button" class="gallery-under">
              Reservar ahora
            </button>
            <Highlight rect={{ top: 30, left: 10, width: 170, height: 40 }} state={state} label={state} />
          </div>
        ))}
      </Section>
      <Section title="Etiquetas">
        <Chip>button .btn</Chip>
        <Chip active>Estilos</Chip>
        <Badge>2 en cola</Badge>
        <Badge tone="brand">recomendada</Badge>
        <StatusDot tone="success" label="Conectado" />
        <StatusDot tone="warning" label="Sin agente" />
        <StatusDot tone="error" label="Servidor apagado" />
        <Pin>1</Pin>
        <Pin empty>2</Pin>
        <Kbd>Alt + P</Kbd>
      </Section>
      <Section title="Contenido">
        <ListItem icon={<Icon name="info" />} detail="app/page.tsx:42" onClick={() => undefined}>
          Componente Hero
        </ListItem>
        <CodeBlock title="app/page.tsx" code={'export const Hero = () => <h1>Reserva</h1>;'} />
        <Table>
          <tr>
            <td>Base</td>
            <td>$100</td>
          </tr>
          <tr>
            <td>Total</td>
            <td>$118</td>
          </tr>
        </Table>
        <EmptyState>No hay resultados</EmptyState>
        <Divider />
      </Section>
    </main>
  );
};
