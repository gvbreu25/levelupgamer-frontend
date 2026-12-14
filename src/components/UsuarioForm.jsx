import React, { useState } from 'react';
import { Campo, Zonas, Aviso } from './Comunes.jsx';
import { runValido, correoValido, claveValida } from '../services/validacion.js';
export function UsuarioForm({ initial = {}, admin = false, onSave }) {
  const [form, setForm] = useState({
    run: '',
    name: '',
    surname: '',
    email: '',
    password: '',
    birthDate: '',
    regionId: '',
    communeId: '',
    address: '',
    role: 'CLIENTE',
    ...initial,
  });
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  function change(e) {
    const { name, value } = e.target;
    setForm((old) => ({ ...old, [name]: value, ...(name === 'regionId' ? { communeId: '' } : {}) }));
  }
  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.surname.trim() || !form.address.trim()) {
      setError('Complete nombre, apellidos y dirección.');
      return;
    }
    if (!runValido(form.run)) {
      setError('RUN inválido, sin puntos ni guion.');
      return;
    }
    if (!correoValido(form.email)) {
      setError('Use correo duoc.cl, profesor.duoc.cl o gmail.com.');
      return;
    }
    if ((!initial.id || form.password) && !claveValida(form.password)) {
      setError('Contraseña entre 4 y 10 caracteres.');
      return;
    }
    setBusy(true);
    try {
      await onSave({
        run: form.run.toUpperCase(),
        name: form.name,
        surname: form.surname,
        email: form.email,
        password: form.password || null,
        birthDate: form.birthDate || null,
        regionId: Number(form.regionId),
        communeId: Number(form.communeId),
        address: form.address,
        role: admin ? form.role : 'CLIENTE',
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="panel">
      <Aviso message={error} />
      {[
        ['RUN (sin puntos ni guion)', 'run', 9],
        ['Nombre', 'name', 50],
        ['Apellidos', 'surname', 100],
        ['Correo electrónico', 'email', 100],
        ['Contraseña', 'password', 10],
      ].map(([label, name, maxLength]) => (
        <Campo
          key={name}
          {...{ label, name, maxLength }}
          type={name === 'password' ? 'password' : name === 'email' ? 'email' : 'text'}
          value={form[name]}
          onChange={change}
          required={name !== 'password' || !initial.id}
          autoComplete={name === 'password' ? 'new-password' : name === 'email' ? 'email' : undefined}
        />
      ))}
      <Campo
        max={new Date().toLocaleDateString('sv-SE')}
        label="Fecha de nacimiento"
        name="birthDate"
        type="date"
        value={form.birthDate || ''}
        onChange={change}
      />
      <Zonas form={form} onChange={change} />
      <Campo
        label="Dirección"
        name="address"
        value={form.address}
        onChange={change}
        required
        maxLength={300}
      />
      {admin && (
        <label className="form-label d-block">
          Rol
          <select className="form-select" name="role" value={form.role} onChange={change}>
            {['ADMINISTRADOR', 'VENDEDOR', 'CLIENTE'].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
      )}
      {initial.id && (
        <p>
          Deje la contraseña vacía para conservarla. Guardar cerrará las sesiones de la cuenta editada.
        </p>
      )}
      <button className="btn btn-primary" disabled={busy}>
        Guardar
      </button>
    </form>
  );
}
