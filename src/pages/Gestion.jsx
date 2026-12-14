import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Campo, Aviso, useDatos } from '../components/Comunes.jsx';
import { UsuarioForm } from '../components/UsuarioForm.jsx';
import { api } from '../services/api.js';
import { dinero, precioValido, stockValido } from '../services/validacion.js';
export function MenuGestion() {
  const { user } = useAuth();
  return (
    <nav aria-label="Administración" className="gestion-menu mb-4">
      {user.role === 'ADMINISTRADOR' && <Link to="/gestion">Resumen</Link>}
      <Link to="/gestion/productos">Productos</Link>
      <Link to="/gestion/pedidos">Pedidos</Link>
      {user.role === 'ADMINISTRADOR' && (
        <>
          <Link to="/gestion/categorias">Categorías</Link>
          <Link to="/gestion/usuarios">Usuarios</Link>
          <Link to="/gestion/criticos">Stock crítico</Link>
          <Link to="/gestion/contacto">Mensajes</Link>
          <Link to="/gestion/reportes">Reportes</Link>
          <Link to="/gestion/perfil">Perfil</Link>
        </>
      )}
    </nav>
  );
}
const inicial = {
  id: '',
  name: '',
  description: '',
  categoryId: '',
  price: '',
  stock: '',
  criticalStock: '',
  image: '',
  offer: false,
};
export function ProductosGestion({ criticos = false }) {
  const { user } = useAuth();
  const admin = user.role === 'ADMINISTRADOR';
  const { data, error, cargar } = useDatos('/productos');
  const categorias = useDatos(admin ? '/categorias' : null);
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  function editar(producto) {
    setEditing(producto?.id || null);
    setForm(
      producto
        ? {
            id: producto.id,
            name: producto.name,
            description: producto.description || '',
            categoryId: producto.categoryId,
            price: producto.price,
            stock: producto.stock,
            criticalStock: producto.criticalStock ?? '',
            image: producto.image || '',
            offer: producto.offer,
          }
        : { ...inicial },
    );
    setMessage('');
  }
  function change(e) {
    const { name, value, checked, type } = e.target;
    setForm((old) => ({ ...old, [name]: type === 'checkbox' ? checked : value }));
  }
  async function save(e) {
    e.preventDefault();
    if (
      !precioValido(form.price) ||
      !stockValido(form.stock) ||
      (form.criticalStock !== '' && !stockValido(form.criticalStock))
    ) {
      setMessage('Precio desde 0 con hasta dos decimales. El stock debe ser un entero desde 0.');
      return;
    }
    if (form.id.trim().length < 3 || !/^[A-Za-z0-9_-]+$/.test(form.id.trim())) {
      setMessage('Ingrese al menos 3 letras, números, guiones o guiones bajos.');
      return;
    }
    setBusy(true);
    try {
      await api(
        editing ? '/productos/' + encodeURIComponent(editing) : '/productos',
        editing ? 'PUT' : 'POST',
        {
          ...form,
          id: form.id.trim(),
          categoryId: Number(form.categoryId),
          price: Number(form.price),
          stock: Number(form.stock),
          criticalStock: form.criticalStock === '' ? null : Number(form.criticalStock),
          image: form.image || null,
        },
      );
      setForm(null);
      setMessage('Producto guardado.');
      cargar();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function retirar(p) {
    if (!window.confirm('¿Retirar ' + p.name + '?')) return;
    try {
      await api('/productos/' + encodeURIComponent(p.id), 'DELETE');
      setForm(null);
      setMessage('Producto retirado.');
      cargar();
    } catch (e) {
      setMessage(e.message);
    }
  }
  const lista = data.filter((p) => !criticos || p.critical);
  return (
    <section>
      <h1>{criticos ? 'Stock crítico' : 'Gestión de productos'}</h1>
      <Aviso message={message || error || categorias.error} />
      {admin && !criticos && (
        <button className="btn btn-primary mb-3" onClick={() => editar(null)}>
          Nuevo producto
        </button>
      )}
      {admin && form && (
        <form className="panel mb-4" onSubmit={save}>
          <h2>{editing ? 'Editar producto' : 'Crear producto'}</h2>
          <Campo
            label="Código"
            maxLength={120}
            name="id"
            value={form.id}
            onChange={change}
            required
            readOnly={!!editing}
          />
          <Campo
            label="Nombre"
            name="name"
            value={form.name}
            onChange={change}
            required
            maxLength={100}
          />
          <label className="d-block mb-3">
            Descripción
            <textarea
              className="form-control"
              name="description"
              maxLength={500}
              value={form.description}
              onChange={change}
            />
          </label>
          <label className="d-block mb-3">
            Categoría
            <select
              className="form-select"
              name="categoryId"
              value={form.categoryId}
              onChange={change}
              required
            >
              <option value="">Seleccione</option>
              {categorias.data.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <Campo
            label="Precio"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={change}
            required
          />
          <Campo
            label="Stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={change}
            required
          />
          <Campo
            label="Stock crítico"
            name="criticalStock"
            type="number"
            min="0"
            step="1"
            value={form.criticalStock}
            onChange={change}
          />
          <Campo
            label="Imagen (HTTPS o /images/)"
            name="image"
            maxLength={500}
            value={form.image}
            onChange={change}
          />
          <label className="d-block mb-3">
            <input type="checkbox" name="offer" checked={form.offer} onChange={change} /> En oferta
          </label>
          <button className="btn btn-primary me-2" disabled={busy}>
            Guardar producto
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setForm(null)}>
            Cancelar
          </button>
        </form>
      )}
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{dinero(p.price)}</td>
                <td>
                  {p.stock} {p.critical && <span className="badge bg-danger">Crítico</span>}
                </td>
                <td>
                  <Link
                    className="btn btn-sm btn-outline-primary me-1"
                    to={'/gestion/productos/' + p.id}
                  >
                    Detalle
                  </Link>
                  {admin && (
                    <>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => editar(p)}>
                        Editar
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => retirar(p)}>
                        Retirar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!lista.length && <p>No hay registros.</p>}
    </section>
  );
}
export function ProductoGestionDetalle() {
  const { id } = useParams();
  const { data, error } = useDatos('/productos/' + encodeURIComponent(id));
  return (
    <section>
      <Aviso message={error} />
      {data?.id && (
        <article className="panel">
          <img className="detalle-imagen" src={data.image || '/images/juego.svg'} alt={data.name} />
          <h1>{data.name}</h1>
          <p>Código {data.id}</p>
          <p>{data.description}</p>
          <p>
            {data.category} · {dinero(data.price)} · Stock: {data.stock}
          </p>
        </article>
      )}
    </section>
  );
}
export function CategoriasGestion() {
  const { data, error, cargar } = useDatos('/categorias');
  const [nombre, setNombre] = useState(''),
    [editing, setEditing] = useState(null),
    [message, setMessage] = useState('');
  async function save(e) {
    e.preventDefault();
    try {
      await api(editing ? '/categorias/' + editing : '/categorias', editing ? 'PUT' : 'POST', {
        name: nombre,
      });
      setNombre('');
      setEditing(null);
      setMessage('Categoría guardada.');
      cargar();
    } catch (e) {
      setMessage(e.message);
    }
  }
  async function remove(id) {
    if (!window.confirm('¿Retirar categoría?')) return;
    try {
      await api('/categorias/' + id, 'DELETE');
      setEditing(null);
      setNombre('');
      setMessage('Categoría retirada.');
      cargar();
    } catch (e) {
      setMessage(e.message);
    }
  }
  return (
    <section>
      <h1>Categorías</h1>
      <Aviso message={message || error} />
      <form className="panel mb-3" onSubmit={save}>
        <Campo
          label="Nombre"
          name="name"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
          maxLength={100}
        />
        <button className="btn btn-primary">{editing ? 'Actualizar' : 'Crear categoría'}</button>
      </form>
      <ul className="list-group">
        {data.map((c) => (
          <li className="list-group-item" key={c.id}>
            {c.name}
            <button
              className="btn btn-sm btn-outline-primary ms-2"
              onClick={() => {
                setEditing(c.id);
                setNombre(c.name);
              }}
            >
              Editar
            </button>
            <button className="btn btn-sm btn-outline-danger ms-2" onClick={() => remove(c.id)}>
              Retirar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
export function UsuariosGestion() {
  const { user, cerrarLocal } = useAuth();
  const { data, error, cargar } = useDatos('/usuarios');
  const [form, setForm] = useState(null),
    [msg, setMsg] = useState('');
  async function guardar(datos) {
    await api(form.id ? '/usuarios/' + form.id : '/usuarios', form.id ? 'PUT' : 'POST', datos);
    if (form.id === user.id) {
      cerrarLocal();
      return;
    }
    setForm(null);
    setMsg('Usuario guardado.');
    cargar();
  }
  async function retirar(u) {
    if (!window.confirm('¿Retirar usuario?')) return;
    try {
      await api('/usuarios/' + u.id, 'DELETE');
      setForm(null);
      setMsg('Usuario retirado.');
      cargar();
    } catch (e) {
      setMsg(e.message);
    }
  }
  return (
    <section>
      <h1>Usuarios</h1>
      <Aviso message={msg || error} />
      <button className="btn btn-primary mb-3" onClick={() => setForm({})}>
        Nuevo usuario
      </button>
      {form && (
        <>
          <UsuarioForm
            key={form.id || 'nuevo'}
            initial={{ ...form, password: '' }}
            admin
            onSave={guardar}
          />
          <button className="btn btn-secondary my-2" onClick={() => setForm(null)}>
            Cancelar
          </button>
        </>
      )}
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>RUN</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((u) => (
              <tr key={u.id}>
                <td>{u.run}</td>
                <td>
                  {u.name} {u.surname}
                </td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  <Link className="btn btn-sm btn-outline-primary me-1" to={'/gestion/usuarios/' + u.id}>
                    Detalle
                  </Link>
                  <button className="btn btn-sm btn-outline-primary me-1" onClick={() => setForm(u)}>
                    Editar
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => retirar(u)}>
                    Retirar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function Mensajes() {
  const { data, error } = useDatos('/contacto');
  return (
    <section>
      <h1>Mensajes de contacto</h1>
      <Aviso message={error} />
      {data.map((m) => (
        <article className="panel mb-3" key={m.id}>
          <h2 className="h5">{m.nombre}</h2>
          <p>{m.correo}</p>
          <p>{m.comentario}</p>
        </article>
      ))}
    </section>
  );
}
