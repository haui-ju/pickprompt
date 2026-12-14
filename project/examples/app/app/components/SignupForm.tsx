'use client';

export const SignupForm = () => (
  <form id="signup" onSubmit={event => event.preventDefault()}>
    <label htmlFor="email">Correo</label>
    <input id="email" type="email" placeholder="tu@correo.com" />
    <label htmlFor="plan">Plan</label>
    <select id="plan">
      <option>Gratis</option>
      <option>Pro</option>
    </select>
    <button type="submit" id="submit">
      Registrarme
    </button>
  </form>
);
