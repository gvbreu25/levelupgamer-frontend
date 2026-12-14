import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { Campo, Zonas, Aviso, Boton, useDatos } from '../components/Comunes.jsx';
import { Boleta } from './Informes.jsx';
import { UsuarioForm } from '../components/UsuarioForm.jsx';
import { api } from '../services/api.js';
import { dinero, correoValido, claveValida } from '../services/validacion.js';
export function Tarjeta({ p }) {
  const { add } = useCart();
  const [msg, setMsg] = useState('');
  return (
    <article className="card h-100">
      <Link to={'/productos/' + p.id}>
        <img
          onError={(e) => {
            if (!e.currentTarget.src.endsWith('/images/juego.svg'))
              e.currentTarget.src = '/images/juego.svg';
          }}
          className="card-img-top"
          src={p.image || '/images/juego.svg'}
          alt={p.name}
        />
      </Link>
      <div className="card-body">
        <small>{p.category}</small>
        <h3 className="h5">
          <Link to={'/productos/' + p.id}>{p.name}</Link>
        </h3>
        {p.offer && <span className="badge bg-success">Oferta</span>}
        <p className="precio">{dinero(p.price)}</p>
        <p>Stock: {p.stock}</p>
        <Boton
          disabled={!p.stock}
          label="Añadir al carrito"
          onClick={() => setMsg(add(p) ? 'Agregado al carrito' : 'Stock insuficiente')}
        />
        <p aria-live="polite">{msg}</p>
      </div>
    </article>
  );
}
export function Catalogo({ home = false, ofertas = false }) {
  const { data, error, loading } = useDatos('/productos');
  const cats = useDatos('/categorias');
  const [params] = useSearchParams();
  const [busqueda, setBusqueda] = useState('');
  let lista = data.filter(
    (p) =>
      (!ofertas || p.offer) &&
      (!params.get('categoria') || String(p.categoryId) === params.get('categoria')) &&
      p.name.toLowerCase().includes(busqueda.toLowerCase()),
  );
  return (
    <>
      {home && (
        <section className="hero">
          <div>
            <span>LEVEL UP GAMER</span>
            <h1>Arma tu equipo</h1>
            <p>Consolas, videojuegos y accesorios para tu próxima partida.</p>
            <Link to="/productos" className="btn btn-primary">
              Ver catálogo
            </Link>
          </div>
          <img alt="Control de videojuegos" src="/images/control.svg" />
        </section>
      )}
      <section>
        <h2>{ofertas ? 'Ofertas' : 'Productos'}</h2>
        <nav className="mb-3">
          <Link to="/productos" className="btn btn-outline-primary me-2">
            Todos
          </Link>
          {cats.data.map((c) => (
            <Link
              key={c.id}
              to={'/productos?categoria=' + c.id}
              className="btn btn-outline-primary me-2 mb-1"
            >
              {c.name}
            </Link>
          ))}
        </nav>
        <Campo
          label="Buscar producto"
          name="buscar"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <Aviso message={error || cats.error} />
        {loading ? (
          <p>Cargando...</p>
        ) : (
          <div className="row g-3">
            {lista.map((p) => (
              <div className="col-12 col-sm-6 col-lg-4" key={p.id}>
                <Tarjeta p={p} />
              </div>
            ))}
            {!lista.length && <p>No hay productos disponibles.</p>}
          </div>
        )}
      </section>
    </>
  );
}
export function Categorias() {
  const { data, error } = useDatos('/categorias');
  return (
    <section>
      <h1>Categorías</h1>
      <Aviso message={error} />
      <div className="row g-3">
        {data.map((c) => (
          <article className="col-md-4" key={c.id}>
            <div className="panel">
              <h2 className="h5">{c.name}</h2>
              <Link to={'/productos?categoria=' + c.id}>Ver productos</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Detalle() {
  const { id } = useParams();
  const { data, error, loading } = useDatos('/productos/' + encodeURIComponent(id));
  return (
    <section>
      <Link to="/productos">Volver al catálogo</Link>
      <Aviso message={error} />
      {loading ? (
        <p>Cargando...</p>
      ) : (
        data?.id && (
          <>
            <Tarjeta p={data} />
            <p className="mt-3">{data.description}</p>
          </>
        )
      )}
    </section>
  );
}
export function Login() {
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' }),
    [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    try {
      if (!correoValido(form.email) || !claveValida(form.password))
        throw new Error('Use un correo permitido y una contraseña de 4 a 10 caracteres.');
      await login(form);
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <section>
      <h1>Iniciar sesión</h1>
      <p>Ingresa con el correo de tu cuenta de Level Up Gamer.</p>
      <form className="panel" onSubmit={submit}>
        <Aviso message={error} />
        <Campo
          label="Correo"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={100}
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Campo
          label="Contraseña"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          maxLength={10}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button className="btn btn-primary">Ingresar</button>
        <Link className="ms-3" to="/registro">
          Crear cuenta
        </Link>
      </form>
    </section>
  );
}
export function Registro() {
  const { register } = useAuth();

  return (
    <section>
      <h1>Crear cuenta</h1>
      <UsuarioForm
        onSave={async (data) => {
          await register(data);
        }}
      />
    </section>
  );
}
export function Carrito() {
  const { items, change, remove, total } = useCart();
  return (
    <section>
      <h1>Carrito</h1>
      {!items.length ? (
        <p>El carrito está vacío.</p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id}>
                    <td>{i.name}</td>
                    <td>{dinero(i.price)}</td>
                    <td>
                      <input
                        className="form-control cantidad"
                        aria-label={'Cantidad ' + i.name}
                        type="number"
                        min="1"
                        max={i.stock}
                        value={i.quantity}
                        onChange={(e) => change(i.id, Number(e.target.value))}
                      />
                    </td>
                    <td>{dinero(i.price * i.quantity)}</td>
                    <td>
                      <button className="btn btn-outline-danger" onClick={() => remove(i.id)}>
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2>Total: {dinero(total)}</h2>
          <Link className="btn btn-primary" to="/checkout">
            Continuar compra
          </Link>
        </>
      )}
    </section>
  );
}
export function Checkout() {
  const { user } = useAuth(),
    { items, clear, total } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({
      address: user.address,
      regionId: user.regionId,
      communeId: user.communeId,
      delivery: 'Domicilio',
    }),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  function change(e) {
    const { name, value } = e.target;
    setForm((old) => ({ ...old, [name]: value, ...(name === 'regionId' ? { communeId: '' } : {}) }));
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const order = await api('/pedidos', 'POST', {
        ...form,
        address: form.address.trim(),
        regionId: Number(form.regionId),
        communeId: Number(form.communeId),
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
      });
      clear();
      navigate('/resultado', { replace: true, state: { order } });
    } catch (e) {
      navigate('/resultado', { state: { error: e.message } });
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h1>Confirmar pedido</h1>
      <p>
        Cliente: {user.name} {user.surname} · {user.email}
      </p>
      <form className="panel" onSubmit={submit}>
        <Aviso message={error} />
        <Campo
          label="Dirección"
          name="address"
          maxLength={300}
          required
          value={form.address}
          onChange={change}
        />
        <Zonas form={form} onChange={change} />
        <label className="d-block mb-3">
          Entrega
          <select className="form-select" name="delivery" value={form.delivery} onChange={change}>
            <option>Domicilio</option>
            <option>Retiro en tienda</option>
          </select>
        </label>
        <p>Total estimado: {dinero(total)}</p>
        <p>Compra de demostración, sin cobro real.</p>
        {!items.length && <p>Agrega un producto para continuar.</p>}
        <button disabled={busy || !items.length} className="btn btn-primary">
          Confirmar pedido
        </button>
      </form>
    </section>
  );
}
export function Pedidos({ propios = false }) {
  const { data, error, loading } = useDatos(propios ? '/pedidos/mios' : '/pedidos');
  return (
    <section>
      <h1>{propios ? 'Mis pedidos' : 'Pedidos'}</h1>
      <Aviso message={error} />
      {data.map((p) =>
        propios ? (
          <Boleta key={p.id} pedido={p} />
        ) : (
          <article className="panel mb-3" key={p.id}>
            <h2 className="h5">
              Pedido #{p.id} · {p.customer}
            </h2>
            <p>
              {p.delivery} · {dinero(p.total)}
            </p>
            <Link to={'/gestion/pedidos/' + p.id}>Ver boleta</Link>
          </article>
        ),
      )}
      {!loading && !error && !data.length && <p>No hay pedidos.</p>}
    </section>
  );
}
export function Contacto() {
  const [form, setForm] = useState({ name: '', email: '', message: '' }),
    [msg, setMsg] = useState('');
  async function submit(e) {
    e.preventDefault();
    try {
      if (!form.name.trim() || !form.message.trim())
        throw new Error('Complete el nombre y el comentario.');
      if (form.email && !correoValido(form.email)) throw new Error('Correo no permitido.');
      await api('/contacto', 'POST', { ...form, email: form.email || null });
      setMsg('Mensaje enviado');
      setForm({ name: '', email: '', message: '' });
    } catch (e) {
      setMsg(e.message);
    }
  }
  return (
    <section>
      <h1>Contacto</h1>
      <form className="panel" onSubmit={submit}>
        <Aviso message={msg} />
        <Campo
          label="Nombre"
          name="name"
          required
          maxLength={100}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Campo
          label="Correo"
          type="email"
          name="email"
          maxLength={100}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <label className="d-block mb-3">
          Comentario
          <textarea
            name="message"
            className="form-control"
            required
            maxLength={500}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
        </label>
        <button className="btn btn-primary">Enviar</button>
      </form>
    </section>
  );
}
export function Nosotros() {
  return (
    <section className="panel">
      <h1>Nosotros</h1>
      <p>
        Level Up Gamer reúne juegos y equipos en un catálogo con precios en pesos chilenos. Puedes
        comparar productos, revisar las existencias y elegir entre retiro y despacho. Las compras son de
        demostración.
      </p>
      <h2>Cómo hacer un pedido</h2>
      <video
        controls
        preload="metadata"
        className="w-100"
        aria-label="Recorrido sin audio por la tienda"
        src="/recorrido.webm"
      />
      <p>
        Elige un producto, añádelo al carrito e inicia sesión. Revisa la dirección y el tipo de entrega
        antes de confirmar. Encontrarás la boleta en Mi cuenta.
      </p>
      <p>Desarrollo individual de gvbreu25 para DSY1104, Duoc UC, con asistencia de IA.</p>
    </section>
  );
}
const posts = [
  {
    id: 'perifericos',
    image: 'teclado',
    title: 'Elige tus periféricos',
    intro: 'Tres medidas para saber si un teclado cabe en tu escritorio.',
    body: 'Primero mide el ancho útil entre la base del monitor y el borde del escritorio. Apoya los antebrazos y deja espacio para mover el mouse a ambos lados sin chocar con el teclado. Si usas pocos números, un modelo compacto libera espacio para el movimiento del brazo.',
    extra:
      'Después revisa la altura de las teclas y el espacio para apoyar las muñecas. Por último, mide la distancia al puerto USB. Si compartes el escritorio con otra persona, prueba también el sonido de los interruptores antes de elegir.',
  },
  {
    id: 'juegos',
    image: 'juego',
    title: 'Encuentra tu próximo juego',
    intro: 'Cómo comparar dos juegos antes de agregarlos al carrito.',
    body: 'Empieza por la plataforma. Un título para consola y su edición para computador pueden tener el mismo nombre, pero requieren equipos distintos. En PC revisa el procesador, la tarjeta gráfica, la memoria y el espacio disponible para actualizaciones.',
    extra:
      'Piensa en cómo quieres jugar. Para compartir una tarde con amigos, comprueba si puedes usar varios controles en la misma pantalla o si cada jugador necesita su propia copia. Compara el contenido de cada edición y revisa si el modo que te interesa requiere una suscripción.',
  },
];
export function Blog() {
  const { id } = useParams();
  const lista = id ? posts.filter((p) => p.id === id) : posts;
  return (
    <section>
      <h1>Blog gamer</h1>
      {!lista.length && <p>Artículo no encontrado.</p>}
      {lista.map((p) => (
        <article key={p.id} className="panel mb-3">
          <img className="detalle-imagen mb-3" src={'/images/' + p.image + '.svg'} alt={p.title} />
          <h2>{p.title}</h2>
          <p>{p.intro}</p>
          {id ? (
            <>
              <p>{p.body}</p>
              <p>{p.extra}</p>
              <Link to="/blog">Volver al blog</Link>
            </>
          ) : (
            <Link to={'/blog/' + p.id}>Leer más</Link>
          )}
        </article>
      ))}
    </section>
  );
}
