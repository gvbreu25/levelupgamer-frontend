import { runValido, correoValido, claveValida, precioValido, stockValido, totalCarrito } from '../services/validacion.js';
describe('Validaciones de la tienda', () => {
    it('acepta RUN válido sin puntos ni guion', () => expect(runValido('100000016')).toBeTrue());
    it('rechaza un dígito verificador incorrecto', () => expect(runValido('100000019')).toBeFalse());
    it('rechaza un RUN con guion', () => expect(runValido('10000001-6')).toBeFalse());
    it('acepta los dominios establecidos en el anexo', () => {
        expect(correoValido('alumno@duoc.cl')).toBeTrue();
        expect(correoValido('docente@profesor.duoc.cl')).toBeTrue();
        expect(correoValido('cliente@gmail.com')).toBeTrue();
    });
    it('rechaza dominios no permitidos', () => expect(correoValido('cliente@example.com')).toBeFalse());
    it('valida el rango de contraseña', () => {
        expect(claveValida('1234')).toBeTrue();
        expect(claveValida('123')).toBeFalse();
        expect(claveValida('12345678901')).toBeFalse();
    });
    it('acepta precio gratuito y decimal', () => {
        expect(precioValido('0')).toBeTrue();
        expect(precioValido('10.50')).toBeTrue();
        expect(precioValido('-1')).toBeFalse();
        expect(precioValido('')).toBeFalse();
    });
    it('acepta solo stock entero no negativo', () => {
        expect(stockValido('0')).toBeTrue();
        expect(stockValido('2.5')).toBeFalse();
        expect(stockValido('-1')).toBeFalse();
    });
    it('calcula el total del carrito', () => expect(totalCarrito([{ price: 1000, quantity: 2 }, { price: 3000, quantity: 1 }])).toBe(5000));
    it('calcula cero si el carrito está vacío', () => expect(totalCarrito([])).toBe(0));
});
