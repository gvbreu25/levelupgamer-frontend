import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { CartProvider } from '../context/CartContext.jsx';
import { api, cliente } from '../services/api.js';
import { ayuda, totalCarrito } from '../services/validacion.js';

const persona = {
  id: 1,
  name: 'Ada',
  surname: 'Prueba',
  email: 'prueba@duoc.cl',
  run: '100000016',
  regionId: 1000,
  communeId: 1001,
  address: 'Calle 1',
  role: 'CLIENTE',
};
const producto = {
  id: 'ABC',
  name: 'Control',
  price: 2500,
  stock: 2,
  criticalStock: 2,
  critical: true,
  categoryId: 1,
  category: 'Consolas',
  offer: true,
  description: 'Inalámbrico',
  image: '/images/control.svg',
};
const pedido = {
  id: 4,
  customer: 'Ada Prueba',
  userId: 1,
  createdAt: '2026-12-10T20:00:00Z',
  delivery: 'Domicilio',
  address: 'Calle 1',
  communeId: 1001,
  total: 2500,
  items: [{ name: 'Control', productId: 'ABC', quantity: 1, subtotal: 2500 }],
};
const respuestas = {
  '/productos': [producto],
  '/productos/ABC': producto,
  '/categorias': [{ id: 1, name: 'Consolas' }],
  '/usuarios': [persona],
  '/usuarios/1': persona,
  '/pedidos': [pedido],
  '/pedidos/4': pedido,
  '/pedidos/mios': [pedido],
  '/contacto': [{ id: 1, nombre: 'Ada', comentario: 'Consulta' }],
};
const admin = 'ADMINISTRADOR',
  vendedor = 'VENDEDOR',
  clienteRol = 'CLIENTE';
describe('Navegación y formularios con respuestas simuladas de Axios', () => {
  let host, root, usuario;
  const campo = (s) => host.querySelector(s);
  const texto = () => host.textContent;
  const boton = (nombre) =>
    Array.from(host.querySelectorAll('button')).find((b) => b.textContent.trim() === nombre);
  async function abrir(ruta, rol) {
    usuario = rol ? { ...persona, role: rol } : null;
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={[ruta]}>
          <AuthProvider>
            <CartProvider>
              <App />
            </CartProvider>
          </AuthProvider>
        </MemoryRouter>,
      );
    });
  }
  async function click(selector) {
    const elemento = typeof selector === 'string' ? campo(selector) : selector;
    expect(elemento).withContext('Elemento que se debe pulsar').toBeTruthy();
    await act(async () => {
      elemento.click();
    });
  }
  async function escribir(nombre, valor) {
    const el = campo('[name="' + nombre + '"]') || campo(nombre);
    const escribirValor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set;
    await act(async () => {
      escribirValor.call(el, valor);
      el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });
  }
  function carrito() {
    localStorage.setItem('levelup_cart', JSON.stringify([{ ...producto, quantity: 1 }]));
  }
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.removeItem('levelup_cart');
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    spyOn(cliente, 'get').and.callFake(async (path) => ({
      data: path === '/auth/me' ? usuario : respuestas[path],
    }));
    spyOn(cliente, 'post').and.callFake(async (path) => ({
      status: 201,
      data: path === '/pedidos' ? pedido : persona,
    }));
    spyOn(cliente, 'put').and.resolveTo({ status: 200, data: producto });
    spyOn(cliente, 'delete').and.resolveTo({ status: 204 });
    spyOn(window, 'confirm').and.returnValue(true);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    localStorage.removeItem('levelup_cart');
  });
  it('filtra el catálogo, abre el detalle y respeta el stock al repetir clics', async () => {
    await abrir('/');
    expect(campo('article')).toBeTruthy();
    await escribir('buscar', 'ausente');
    expect(texto()).toContain('No hay productos');
    await escribir('buscar', 'con');
    await click('article a');
    expect(texto()).toContain('Inalámbrico');
    for (let i = 0; i < 3; i++) await click(boton('Añadir al carrito'));
    expect(texto()).toContain('Stock insuficiente');
    await click('a[href="/carrito"]');
    expect(campo('input').value).toBe('2');
    await escribir('input', '1');
    expect(JSON.parse(localStorage.getItem('levelup_cart'))[0].quantity).toBe(1);
    await click(boton('Quitar'));
    expect(texto()).toContain('vacío');
  });
  it('carga categorías y enlaza sus productos', async () => {
    await abrir('/categorias');
    await click('article a');
    expect(texto()).toContain('Control');
  });
  it('muestra ofertas y permite leer ambas noticias', async () => {
    await abrir('/ofertas');
    expect(campo('.badge').textContent).toBe('Oferta');
    await click('a[href="/blog"]');
    expect(host.querySelectorAll('article').length).toBe(2);
    await click('article a');
    expect(texto()).toContain('escritorio');
    await click('article a');
    await click('a[href="/blog/juegos"]');
    expect(texto()).toContain('plataforma');
    await click('a[href="/nosotros"]');
    expect(campo('video').controls).toBeTrue();
  });
  it('impide ingresar al panel sin sesión', async () => {
    await abrir('/gestion/usuarios');
    expect(texto()).toContain('Iniciar sesión');
    expect(campo('.gestion-menu')).toBeNull();
  });
  it('valida el correo mientras se escribe y abre sesión', async () => {
    await abrir('/login');
    await escribir('email', 'x@example.com');
    expect(campo('[role=alert]').textContent).toContain('@duoc.cl');
    await escribir('email', persona.email);
    await escribir('password', crypto.randomUUID().slice(0, 8));
    await click(boton('Ingresar'));
    expect(texto()).toContain('Mi cuenta');
    await click(boton('Salir'));
    expect(texto()).toContain('Iniciar sesión');
  });
  it('informa rechazo de credenciales', async () => {
    cliente.post.and.rejectWith({ response: { status: 401, data: { message: 'Clave incorrecta' } } });
    await abrir('/login');
    await escribir('email', persona.email);
    await escribir('password', crypto.randomUUID().slice(0, 8));
    await click(boton('Ingresar'));
    expect(texto()).toContain('Clave incorrecta');
  });
  it('crea una cuenta cliente sin selector de rol y reinicia comuna al cambiar región', async () => {
    await abrir('/registro');
    expect(campo('[name=role]')).toBeNull();
    for (const n of ['run', 'name', 'surname', 'email', 'address', 'regionId', 'communeId'])
      await escribir(n, persona[n]);
    await escribir('regionId', 2000);
    expect(campo('[name=communeId]').value).toBe('');
    await escribir('regionId', 1000);
    await escribir('communeId', 1001);
    await escribir('password', crypto.randomUUID().slice(0, 8));
    await click(boton('Guardar'));
    expect(cliente.post.calls.mostRecent().args[1].role).toBe(clienteRol);
    expect(texto()).toContain('Mi cuenta');
  });
  it('envía contacto sin correo y limpia el formulario', async () => {
    await abrir('/contacto');
    await escribir('name', 'Ada');
    await escribir('message', 'Hola');
    await click(boton('Enviar'));
    expect(cliente.post.calls.mostRecent().args[1].email).toBeNull();
    expect(campo('textarea').value).toBe('');
    expect(texto()).toContain('Mensaje enviado');
  });
  it('muestra un error al enviar solo espacios', async () => {
    await abrir('/contacto');
    await escribir('name', 'Ada');
    await escribir('message', '  ');
    await click(boton('Enviar'));
    expect(cliente.post).not.toHaveBeenCalled();
    expect(texto()).toContain('Complete');
  });
  it('impide que un cliente entre en gestión', async () => {
    await abrir('/gestion', clienteRol);
    expect(campo('.gestion')).toBeNull();
    expect(texto()).toContain('Arma tu equipo');
  });
  it('autocompleta el checkout y solo transmite código y cantidad por artículo', async () => {
    carrito();
    await abrir('/checkout', clienteRol);
    expect(campo('[name=address]').value).toBe('Calle 1');
    await escribir('delivery', 'Retiro en tienda');
    await click(boton('Confirmar pedido'));
    expect(cliente.post.calls.mostRecent().args[1].items).toEqual([{ productId: 'ABC', quantity: 1 }]);
    expect(texto()).toContain('Pedido registrado');
    expect(localStorage.getItem('levelup_cart')).toBe('[]');
    await click('a[href="/mi-cuenta"]');
    expect(texto()).toContain('Pedido #4');
  });
  it('conserva el carrito si se rechaza el pedido', async () => {
    carrito();
    cliente.post.and.rejectWith({ response: { status: 409, data: { message: 'Stock insuficiente' } } });
    await abrir('/checkout', clienteRol);
    await click(boton('Confirmar pedido'));
    expect(texto()).toContain('Stock insuficiente');
    expect(JSON.parse(localStorage.getItem('levelup_cart')).length).toBe(1);
  });
  it('descarta almacenamiento corrupto', async () => {
    localStorage.setItem('levelup_cart', '{');
    await abrir('/carrito');
    expect(texto()).toContain('vacío');
  });
  it('limita el vendedor a productos, pedidos y sus detalles', async () => {
    await abrir('/gestion/usuarios', vendedor);
    expect(host.querySelectorAll('.gestion-menu a').length).toBe(2);
    expect(boton('Editar')).toBeUndefined();
    await click('a[href="/gestion/productos/ABC"]');
    expect(texto()).toContain('Inalámbrico');
    await click('a[href="/gestion/pedidos"]');
    await click('a[href="/gestion/pedidos/4"]');
    expect(texto()).toContain('Pedido #4');
  });
  it('resume alertas, ventas, perfil y mensajes del administrador', async () => {
    await abrir('/gestion', admin);
    expect(texto()).toContain('Reponer inventario');
    await click('a[href="/gestion/reportes"]');
    expect(texto()).toContain('Ventas por mes');
    await click('a[href="/gestion/perfil"]');
    expect(texto()).toContain('Cerrillos');
    await click('a[href="/gestion/contacto"]');
    expect(texto()).toContain('Consulta');
    await click('a[href="/gestion/criticos"]');
    expect(texto()).toContain('Crítico');
  });
  it('crea un producto gratuito, edita y retira por código', async () => {
    await abrir('/gestion/productos', admin);
    await click(boton('Nuevo producto'));
    for (const [k, v] of Object.entries({
      id: 'PR2',
      name: 'Libre',
      categoryId: 1,
      price: 0,
      stock: 3,
      criticalStock: 0,
    }))
      await escribir(k, v);
    await click('[name=offer]');
    await click(boton('Guardar producto'));
    expect(cliente.post.calls.mostRecent().args[1]).toEqual(
      jasmine.objectContaining({ price: 0, offer: true, stock: 3 }),
    );
    await click(boton('Editar'));
    expect(campo('[name=id]').readOnly).toBeTrue();
    await escribir('price', '1.25');
    await click(boton('Guardar producto'));
    expect(cliente.put.calls.mostRecent().args[1].price).toBe(1.25);
    await click(boton('Retirar'));
    expect(cliente.delete.calls.mostRecent().args[0]).toBe('/productos/ABC');
  });
  it('permite cancelar un retiro', async () => {
    window.confirm.and.returnValue(false);
    await abrir('/gestion/productos', admin);
    await click(boton('Retirar'));
    expect(cliente.delete).not.toHaveBeenCalled();
    await click(boton('Nuevo producto'));
    await click(boton('Cancelar'));
    expect(campo('form')).toBeNull();
  });
  it('crea, actualiza y retira categorías', async () => {
    await abrir('/gestion/categorias', admin);
    await escribir('name', 'Juegos');
    await click(boton('Crear categoría'));
    expect(cliente.post.calls.mostRecent().args[0]).toBe('/categorias');
    await click(boton('Editar'));
    await escribir('name', 'Accesorios');
    await click(boton('Actualizar'));
    expect(cliente.put.calls.mostRecent().args[1].name).toBe('Accesorios');
    await click(boton('Retirar'));
    expect(cliente.delete.calls.mostRecent().args[0]).toBe('/categorias/1');
  });
  it('abre el panel al iniciar sesión de administrador', async () => {
    cliente.post.and.resolveTo({ status: 200, data: { ...persona, role: admin } });
    await abrir('/login');
    await escribir('email', persona.email);
    await escribir('password', crypto.randomUUID().slice(0, 8));
    await click(boton('Ingresar'));
    expect(texto()).toContain('Panel de administración');
  });
  it('actualiza el usuario conservando la contraseña si el campo queda vacío', async () => {
    await abrir('/gestion/usuarios', admin);
    await click(boton('Editar'));
    await escribir('name', 'Actualizado');
    await click(boton('Guardar'));
    expect(cliente.put.calls.mostRecent().args[1].password).toBeNull();
    expect(texto()).toContain('Iniciar sesión');
  });
  it('impide guardar un usuario sin nombre incluso si se omite la validación nativa', async () => {
    await abrir('/registro');
    await act(async () => {
      campo('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(texto()).toContain('Complete nombre');
    expect(cliente.post).not.toHaveBeenCalled();
  });
  for (const [n, valor, mensaje] of [
    ['run', '100000019', 'RUN inválido'],
    ['email', 'x@otro.cl', 'Use correo'],
    ['password', 'a', 'Contraseña entre'],
  ]) {
    it('rechaza ' + n + ' incorrecto antes del envío de usuario', async () => {
      await abrir('/gestion/usuarios', admin);
      await click(boton('Editar'));
      await escribir(n, valor);
      await act(async () => {
        campo('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
      expect(texto()).toContain(mensaje);
      expect(cliente.put).not.toHaveBeenCalled();
    });
  }
  it('muestra conflicto de correo en el formulario de usuario', async () => {
    cliente.put.and.rejectWith({
      response: { status: 409, data: { message: 'Correo ya registrado.' } },
    });
    await abrir('/gestion/usuarios', admin);
    await click(boton('Editar'));
    await click(boton('Guardar'));
    expect(texto()).toContain('Correo ya registrado.');
  });
  it('impide eliminar una categoría ocupada y muestra el aviso', async () => {
    cliente.delete.and.rejectWith({
      response: { status: 409, data: { message: 'Categoría ocupada.' } },
    });
    await abrir('/gestion/categorias', admin);
    await click(boton('Retirar'));
    expect(texto()).toContain('Categoría ocupada.');
  });
  it('presenta la caída de la API en el catálogo', async () => {
    cliente.get.and.rejectWith(new Error('Red'));
    await abrir('/');
    expect(texto()).toContain('No se pudo conectar');
  });
  it('impide el checkout si no hay productos', async () => {
    await abrir('/checkout', clienteRol);
    expect(boton('Confirmar pedido').disabled).toBeTrue();
  });
  it('gestiona usuarios y abre el historial', async () => {
    await abrir('/gestion/usuarios', admin);
    await click(boton('Nuevo usuario'));
    expect(campo('[name=role]').options.length).toBe(3);
    await click(boton('Cancelar'));
    await click(boton('Editar'));
    await escribir('role', vendedor);
    await click(boton('Cancelar'));
    await click(boton('Retirar'));
    expect(cliente.delete.calls.mostRecent().args[0]).toBe('/usuarios/1');
    await click('a[href="/gestion/usuarios/1"]');
    expect(texto()).toContain('Historial de compras');
    expect(texto()).toContain('Pedido #4');
  });
  it('presenta errores de red, permisos y sesión', async () => {
    for (const [status, msg] of [
      [0, 'conectar'],
      [403, 'denegado'],
      [401, 'Inicie'],
      [500, '500'],
    ]) {
      cliente.get.and.rejectWith({ response: { status } });
      await expectAsync(api('/productos')).toBeRejectedWithError(new RegExp(msg));
    }
  });
});
describe('Límites de campos', () => {
  for (const [nombre, valor] of [
    ['id', 'A'],
    ['run', '0000000'],
    ['price', -2],
    ['stock', 0.5],
    ['image', 'http://ejemplo'],
    ['birthDate', '2099-01-01'],
    ['email', 'a'.repeat(100) + '@duoc.cl'],
    ['password', '   '],
    ['password', 'abc'],
  ]) {
    it('orienta al corregir ' + nombre + ' (' + String(valor).slice(0, 8) + ')', () =>
      expect(ayuda(nombre, valor, true)).not.toBe(''),
    );
  }
  it('trata las fracciones como centavos', () =>
    expect(totalCarrito([{ price: 0.1, quantity: 3 }])).toBe(0.3));
});
