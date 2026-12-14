export function runValido(run) {
    if (!/^[0-9]{6,8}[0-9Kk]$/.test(run))
        return false;
    let suma = 0, factor = 2;
    for (let i = run.length - 2; i >= 0; i--) {
        suma += Number(run[i]) * factor;
        factor = factor === 7 ? 2 : factor + 1;
    }
    const dv = 11 - suma % 11;
    return run.slice(-1).toUpperCase() === (dv === 11 ? '0' : dv === 10 ? 'K' : String(dv));
}
export function correoValido(correo) { return correo.length <= 100 && /^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i.test(correo); }
export function claveValida(clave) { return clave.length >= 4 && clave.length <= 10; }
export function precioValido(precio) { return precio !== '' && Number.isFinite(Number(precio)) && Number(precio) >= 0; }
export function stockValido(stock) { return stock !== '' && Number.isInteger(Number(stock)) && Number(stock) >= 0; }
export function totalCarrito(items) { return items.reduce((suma, item) => suma + item.price * item.quantity, 0); }
export function dinero(valor) { return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 2 }).format(valor); }
