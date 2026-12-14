import React from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { useCart } from './context/CartContext.jsx';
import { Protegida } from './components/Comunes.jsx';
import { Catalogo, Categorias, Detalle, Login, Registro, Carrito, Checkout, Pedidos, Contacto, Nosotros, Blog } from './pages/Tienda.jsx';
import { ProductosGestion, ProductoGestionDetalle, CategoriasGestion, UsuariosGestion, Mensajes, MenuGestion } from './pages/Gestion.jsx';
import { dinero } from './services/validacion.js';
function Tienda() { const { user } = useAuth(); return user?.role === 'VENDEDOR' ? <Navigate to="/gestion" replace/> : <Outlet />; }
function Resultado() { const { state } = useLocation(); return <section><h1>{state?.order ? 'Pedido registrado' : 'No hay pedido confirmado'}</h1>{state?.order && <p>Pedido #{state.order.id} · Total: {dinero(state.order.total)}</p>}<Link to="/productos">Volver a la tienda</Link></section>; }
function Barra() { const { user, logout } = useAuth(), { items } = useCart(), navigate = useNavigate(); const vendedor = user?.role === 'VENDEDOR'; return <header className="encabezado"><nav className="container py-3 d-flex flex-wrap gap-3 align-items-center"><Link className="marca" to={vendedor ? '/gestion' : '/'}>LEVEL UP GAMER</Link>{!vendedor && <><Link to="/productos">Productos</Link><Link to="/categorias">Categorías</Link><Link to="/ofertas">Ofertas</Link><Link to="/nosotros">Nosotros</Link><Link to="/blog">Blog</Link><Link to="/contacto">Contacto</Link><Link to="/carrito">Carrito ({items.reduce((s, i) => s + i.quantity, 0)})</Link></>}{user ? <><span>{user.name} ({user.role})</span>{user.role !== 'CLIENTE' && <Link to="/gestion">Gestión</Link>}{!vendedor && <Link to="/mi-cuenta">Mi cuenta</Link>}<button className="btn btn-sm btn-outline-light" onClick={async () => { try {
    await logout();
    navigate('/');
}
catch (e) {
    alert(e.message);
} }}>Salir</button></> : <><Link to="/login">Ingresar</Link><Link to="/registro">Registro</Link></>}</nav></header>; }
export default function App() {
    const { loading, user } = useAuth();
    return <><Barra /><main className="container py-4">{loading ? <p>Verificando sesión...</p> : <Routes>
        <Route element={<Tienda />}><Route path="/" element={<Catalogo home/>}/><Route path="/productos" element={<Catalogo />}/><Route path="/productos/:id" element={<Detalle />}/><Route path="/categorias" element={<Categorias />}/><Route path="/ofertas" element={<Catalogo ofertas/>}/><Route path="/carrito" element={<Carrito />}/><Route path="/contacto" element={<Contacto />}/><Route path="/nosotros" element={<Nosotros />}/><Route path="/blog" element={<Blog />}/><Route path="/blog/:id" element={<Blog />}/></Route>
        <Route path="/login" element={<Login />}/><Route path="/registro" element={<Registro />}/>
        <Route element={<Protegida roles={['CLIENTE', 'ADMINISTRADOR']}/>}><Route path="/checkout" element={<Checkout />}/><Route path="/resultado" element={<Resultado />}/><Route path="/mi-cuenta" element={<Pedidos propios/>}/></Route>
        <Route element={<Protegida roles={['ADMINISTRADOR', 'VENDEDOR']}/>}><Route path="/gestion" element={<ProductosGestion />}/><Route path="/gestion/productos/:id" element={<ProductoGestionDetalle />}/><Route path="/gestion/pedidos" element={<><MenuGestion /><Pedidos /></>}/></Route>
        <Route element={<Protegida roles={['ADMINISTRADOR']}/>}><Route path="/gestion/usuarios" element={<UsuariosGestion />}/><Route path="/gestion/categorias" element={<CategoriasGestion />}/><Route path="/gestion/criticos" element={<ProductosGestion criticos/>}/><Route path="/gestion/contacto" element={<Mensajes />}/></Route>
        <Route path="*" element={<Navigate to={user?.role === 'VENDEDOR' ? '/gestion' : '/'} replace/>}/></Routes>}</main><footer className="pie"><div className="container">Level Up Gamer · Proyecto académico DSY1104 · <Link to={user?.role === 'VENDEDOR' ? '/gestion' : '/contacto'}>Contacto</Link></div></footer></>;
}
