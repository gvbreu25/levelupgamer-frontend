import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../context/CartContext.jsx';
import { Tarjeta } from '../pages/Tienda.jsx';
import { Aviso, Boton, Campo, Zonas } from '../components/Comunes.jsx';
describe('Componentes React', () => {
  let host, root;
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    host = document.createElement('div');
    document.body.appendChild(host);
    localStorage.removeItem('levelup_cart');
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });
  function mostrar(node) {
    act(() => root.render(node));
  }
  it('renderiza todos los productos recibidos', () => {
    mostrar(
      <MemoryRouter>
        <CartProvider>
          <Tarjeta p={{ id: 'P01', name: 'Control', price: 1000, stock: 4, category: 'Accesorios' }} />
          <Tarjeta p={{ id: 'P02', name: 'Consola', price: 2000, stock: 2, category: 'Consolas' }} />
        </CartProvider>
      </MemoryRouter>,
    );
    expect(host.querySelectorAll('article').length).toBe(2);
    expect(host.textContent).toContain('Consola');
  });
  it('solo muestra aviso cuando existe un mensaje', () => {
    mostrar(<Aviso message="" />);
    expect(host.querySelector('[role=alert]')).toBeNull();
    mostrar(<Aviso message="Stock insuficiente" />);
    expect(host.querySelector('[role=alert]').textContent).toBe('Stock insuficiente');
  });
  it('recibe las props del botón y llama su evento', () => {
    const click = jasmine.createSpy('click');
    mostrar(<Boton label="Guardar" onClick={click} />);
    expect(host.querySelector('button').textContent).toBe('Guardar');
    act(() => host.querySelector('button').click());
    expect(click).toHaveBeenCalledTimes(1);
  });
  it('actualiza el estado y guarda el carrito al agregar un producto', () => {
    mostrar(
      <MemoryRouter>
        <CartProvider>
          <Tarjeta p={{ id: 'P01', name: 'Control', price: 1000, stock: 4, category: 'Accesorios' }} />
        </CartProvider>
      </MemoryRouter>,
    );
    act(() => host.querySelector('button').click());
    expect(host.textContent).toContain('Agregado al carrito');
    expect(JSON.parse(localStorage.getItem('levelup_cart'))[0].quantity).toBe(1);
  });
  it('renderiza un campo con atributos de validación', () => {
    mostrar(
      <Campo
        label="Correo"
        name="email"
        type="email"
        required
        maxLength={100}
        value=""
        onChange={() => {}}
      />,
    );
    const input = host.querySelector('input');
    expect(input.required).toBeTrue();
    expect(input.type).toBe('email');
    expect(input.maxLength).toBe(100);
  });
  it('solo muestra comunas de la región seleccionada', () => {
    mostrar(<Zonas form={{ regionId: 1000, communeId: '' }} onChange={() => {}} />);
    const options = Array.from(host.querySelectorAll('select[name=communeId] option')).map(
      (o) => o.textContent,
    );
    expect(options).toContain('Cerrillos');
    expect(options).not.toContain('Iquique');
  });
});
