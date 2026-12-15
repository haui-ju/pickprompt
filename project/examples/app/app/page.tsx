import { Counter } from './components/Counter';
import { RoomList } from './components/RoomList';
import { SignupForm } from './components/SignupForm';
import { StatsTable } from './components/StatsTable';

export default function Page() {
  return (
    <main id="app">
      <header id="topbar">
        <strong id="brand">Playground</strong>
        <nav>
          <a href="#forms">Formulario</a>
          <a href="#lists">Listas</a>
          <a href="#stats">Datos</a>
          <a href="/dialogs">Diálogos</a>
        </nav>
      </header>
      <section id="hero">
        <h1 id="title">Playground de pickprompt</h1>
        <p id="subtitle">Elige cualquier elemento de esta página para probar la interfaz.</p>
        <div className="actions">
          <button id="save" className="primary">
            Guardar
          </button>
          <button id="cancel">Cancelar</button>
          <button id="disabled" disabled>
            Deshabilitado
          </button>
          <Counter />
        </div>
      </section>
      <section id="forms">
        <h2>Formulario</h2>
        <SignupForm />
      </section>
      <section id="lists">
        <h2>Listas</h2>
        <RoomList />
      </section>
      <section id="stats">
        <h2>Datos</h2>
        <StatsTable />
        <p id="note">
          Un párrafo largo para probar textos: lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
          tempor incididunt ut labore et dolore magna aliqua.
        </p>
      </section>
      <div id="deep">
        <div>
          <div>
            <div>
              <div>
                <span id="deep-leaf">Elemento muy anidado</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
