import React from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { useCart } from './context/CartContext.jsx';
import { Protegida } from './components/Comunes.jsx';
import {
  Catalogo,
  Categorias,
  Detalle,
  Login,
  Registro,
  Carrito,
  Checkout,
  Pedidos,
  Contacto,
  Nosotros,
  Blog,
} from './pages/Tienda.jsx';
import {
  ProductosGestion,
  ProductoGestionDetalle,
  CategoriasGestion,
  UsuariosGestion,
  Mensajes,
  MenuGestion,
} from './pages/Gestion.jsx';
import { Boleta, Perfil, VerPedido, VerUsuario, Reportes } from './pages/Informes.jsx';

function Tienda() {
  const { user } = useAuth();
  return user?.role === 'VENDEDOR' ? <Navigate to="/gestion" replace /> : <Outlet />;
}

function Resultado() {
  const { state } = useLocation();
  const { user } = useAuth();
  const pedido = state?.order?.userId === user.id ? state.order : null;
  return (
    <section>
      <h1>{pedido ? 'Pedido registrado' : 'Pedido no confirmado'}</h1>
      {pedido ? (
        <Boleta pedido={pedido} />
      ) : (
        <>
          <p role="alert">{state?.error || 'No hay una confirmación disponible.'}</p>
          <p>
            Revisa tus pedidos antes de reintentar. Si no se registró la compra, comprueba el stock en el
            carrito.
          </p>
          <Link className="btn btn-primary me-3" to="/carrito">
            Revisar carrito
          </Link>
        </>
      )}
      <Link className="me-3" to="/mi-cuenta">
        Mis pedidos
      </Link>
      <Link to="/productos">Volver a la tienda</Link>
    </section>
  );
}

function Barra() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();
  const vendedor = user?.role === 'VENDEDOR';
  async function salir() {
    try {
      await logout();
      navigate('/login');
    } catch (e) {
      alert(e.message);
    }
  }
  return (
    <header className="encabezado">
      <nav aria-label="Principal" className="container py-3 d-flex flex-wrap align-items-center">
        <Link className="marca" to={vendedor ? '/gestion' : '/'}>
          <img src="/images/logo.svg" width="36" height="36" alt="" />
          LEVEL UP GAMER
        </Link>
        {!vendedor && (
          <>
            <Link to="/productos">Productos</Link>
            <Link to="/categorias">Categorías</Link>
            <Link to="/ofertas">Ofertas</Link>
            <Link to="/nosotros">Nosotros</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/contacto">Contacto</Link>
            <Link className="carro" to="/carrito">
              Carrito ({items.reduce((s, i) => s + i.quantity, 0)})
            </Link>
          </>
        )}
        {user ? (
          <>
            <span>
              {user.name} ({user.role})
            </span>
            {!vendedor && (
              <>
                {user.role === 'ADMINISTRADOR' && <Link to="/gestion">Gestión</Link>}
                <Link to="/mi-cuenta">Mi cuenta</Link>
              </>
            )}
            <button className="btn btn-sm btn-outline-light" onClick={salir}>
              Salir
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Ingresar</Link>
            <Link to="/registro">Registro</Link>
          </>
        )}
      </nav>
    </header>
  );
}
function Gestion() {
  return (
    <div className="gestion">
      <MenuGestion />
      <div className="contenido">
        <Outlet />
      </div>
    </div>
  );
}
function InicioGestion() {
  const { user } = useAuth();
  return user.role === 'VENDEDOR' ? <Navigate to="/gestion/productos" replace /> : <Reportes resumen />;
}
export default function App() {
  const { loading, user } = useAuth();
  if (loading) return <main className="container py-4">Verificando sesión…</main>;
  return (
    <>
      <Barra />
      <main className="container py-4">
        <Routes>
          <Route element={<Tienda />}>
            <Route path="/" element={<Catalogo home />} />
            <Route path="/productos" element={<Catalogo />} />
            <Route path="/productos/:id" element={<Detalle />} />
            <Route path="/categorias" element={<Categorias />} />
            <Route path="/ofertas" element={<Catalogo ofertas />} />
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/contacto" element={<Contacto />} />
            <Route path="/nosotros" element={<Nosotros />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<Blog />} />
            <Route
              path="/login"
              element={
                user ? <Navigate to={user.role === 'CLIENTE' ? '/' : '/gestion'} replace /> : <Login />
              }
            />
            <Route path="/registro" element={user ? <Navigate to="/" replace /> : <Registro />} />
          </Route>
          <Route element={<Protegida roles={['CLIENTE', 'ADMINISTRADOR']} />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/resultado" element={<Resultado />} />
            <Route path="/mi-cuenta" element={<Pedidos propios />} />
          </Route>
          <Route element={<Protegida roles={['ADMINISTRADOR', 'VENDEDOR']} />}>
            <Route path="/gestion" element={<Gestion />}>
              <Route index element={<InicioGestion />} />
              <Route path="productos" element={<ProductosGestion />} />
              <Route path="productos/:id" element={<ProductoGestionDetalle />} />
              <Route path="pedidos" element={<Pedidos />} />
              <Route path="pedidos/:id" element={<VerPedido />} />
              <Route element={<Protegida roles={['ADMINISTRADOR']} />}>
                <Route path="usuarios" element={<UsuariosGestion />} />
                <Route path="usuarios/:id" element={<VerUsuario />} />
                <Route path="categorias" element={<CategoriasGestion />} />
                <Route path="criticos" element={<ProductosGestion key="criticos" criticos />} />
                <Route path="contacto" element={<Mensajes />} />
                <Route path="reportes" element={<Reportes />} />
                <Route path="perfil" element={<Perfil />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="pie">
        <div className="container">
          Level Up Gamer · Tienda de demostración · DSY1104{' '}
          {user?.role !== 'VENDEDOR' && (
            <>
              {' '}
              · <Link to="/contacto">Contacto</Link>
            </>
          )}
        </div>
      </footer>
    </>
  );
}
