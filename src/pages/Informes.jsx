import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Aviso, useDatos } from '../components/Comunes.jsx';
import { dinero } from '../services/validacion.js';
import { comunas, regiones } from '../data/zonas.js';

export function Boleta({ pedido }) {
  return (
    <article className="panel mb-3">
      <h2 className="h5">
        Pedido #{pedido.id} · {pedido.customer}
      </h2>
      <p>
        {new Date(pedido.createdAt).toLocaleString('es-CL')} · {pedido.delivery}
      </p>
      <p>
        {pedido.address}, {comunas.find((c) => c.id === pedido.communeId)?.nombre}
      </p>
      <ul>
        {pedido.items.map((i) => (
          <li key={i.productId}>
            {i.name} × {i.quantity} · {dinero(i.subtotal)}
          </li>
        ))}
      </ul>
      <strong>Total {dinero(pedido.total)}</strong>
    </article>
  );
}

export function VerPedido() {
  const { id } = useParams();
  const { data, error } = useDatos('/pedidos/' + id);
  return (
    <>
      <Link to="/gestion/pedidos">Volver a pedidos</Link>
      <Aviso message={error} />
      {data.id && <Boleta pedido={data} />}
    </>
  );
}

function Ficha({ usuario }) {
  return (
    <article className="panel mb-3">
      <h2>
        {usuario.name} {usuario.surname}
      </h2>
      <p>
        {usuario.role} · {usuario.email}
      </p>
      <p>
        RUN {usuario.run} · Nacimiento {usuario.birthDate || 'sin registrar'}
      </p>
      <p>
        {usuario.address} · {comunas.find((c) => c.id === usuario.communeId)?.nombre} ·{' '}
        {regiones.find((r) => r.id === usuario.regionId)?.nombre}
      </p>
    </article>
  );
}

export function Perfil() {
  const { user } = useAuth();
  return (
    <>
      <h1>Mi perfil</h1>
      <Ficha usuario={user} />
    </>
  );
}

export function VerUsuario() {
  const { id } = useParams();
  const cuenta = useDatos('/usuarios/' + id);
  const pedidos = useDatos('/pedidos');
  const lista = pedidos.data.filter((p) => String(p.userId) === id);
  return (
    <>
      <Link to="/gestion/usuarios">Volver a usuarios</Link>
      <Aviso message={cuenta.error || pedidos.error} />
      {cuenta.data.id && <Ficha usuario={cuenta.data} />}
      <h2>Historial de compras</h2>
      {lista.map((p) => (
        <Boleta pedido={p} key={p.id} />
      ))}
      {!pedidos.loading && !lista.length && <p>Sin pedidos registrados.</p>}
    </>
  );
}

export function Reportes({ resumen = false }) {
  const productos = useDatos('/productos');
  const pedidos = useDatos('/pedidos');
  const usuarios = useDatos('/usuarios');
  const ventas = pedidos.data.reduce((s, p) => s + p.total, 0);
  const criticos = productos.data.filter((p) => p.critical);
  const datos = [
    ['Ventas registradas', dinero(ventas), '/gestion/pedidos'],
    ['Pedidos', pedidos.data.length, '/gestion/pedidos'],
    ['Usuarios activos', usuarios.data.length, '/gestion/usuarios'],
    ['Productos activos', productos.data.length, '/gestion/productos'],
    ['Stock crítico', criticos.length, '/gestion/criticos'],
  ];
  const unidades = {};
  for (const p of pedidos.data) {
    for (const i of p.items) unidades[i.productId] = (unidades[i.productId] || 0) + i.quantity;
  }
  const meses = {};
  for (const p of pedidos.data) {
    const mes = new Date(p.createdAt).toLocaleDateString('es-CL', { year: 'numeric', month: 'long' });
    meses[mes] = (meses[mes] || 0) + p.total;
  }
  const error = productos.error || pedidos.error || usuarios.error;
  if (error) return <Aviso message={error} />;
  if (productos.loading || pedidos.loading || usuarios.loading) return <p>Calculando indicadores…</p>;
  return (
    <section>
      <h1>{resumen ? 'Panel de administración' : 'Reportes'}</h1>
      <div className="row g-3 mb-4">
        {datos.map(([label, valor, to]) => (
          <div className="col-sm-6 col-xl-4" key={label}>
            <Link className="indicador" to={to}>
              {label}
              <strong>{valor}</strong>
            </Link>
          </div>
        ))}
      </div>
      {resumen ? (
        <>
          <h2>Reponer inventario</h2>
          {criticos.length ? (
            criticos.map((p) => (
              <p key={p.id}>
                <Link to={'/gestion/productos/' + p.id}>{p.name}</Link> · {p.stock} disponibles de un
                mínimo de {p.criticalStock}
              </p>
            ))
          ) : (
            <p>Sin alertas de stock.</p>
          )}
          <Link to="/gestion/reportes">Ver reportes completos</Link>
        </>
      ) : (
        <>
          <h2>Ventas por mes</h2>
          {!pedidos.data.length && <p>Aún no hay ventas.</p>}
          {Object.entries(meses).map(([mes, total]) => (
            <div className="mb-3" key={mes}>
              {mes} · {dinero(total)}
              <progress
                className="d-block w-100"
                value={total}
                max={Math.max(1, ...Object.values(meses))}
              />
            </div>
          ))}
          <h2>Inventario y ventas por producto activo</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Stock</th>
                  <th>Umbral</th>
                  <th>Vendidos</th>
                </tr>
              </thead>
              <tbody>
                {productos.data.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.stock}</td>
                    <td>{p.criticalStock ?? 'Sin definir'}</td>
                    <td>{unidades[p.id] || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
