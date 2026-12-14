export function runValido(run) {
  if (!run || /^0+[0kK]$/.test(run) || !/^[0-9]{6,8}[0-9Kk]$/.test(run)) return false;
  let suma = 0,
    factor = 2;
  for (let i = run.length - 2; i >= 0; i--) {
    suma += Number(run[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const dv = 11 - (suma % 11);
  return run.slice(-1).toUpperCase() === (dv === 11 ? '0' : dv === 10 ? 'K' : String(dv));
}
export function correoValido(correo) {
  return (
    typeof correo === 'string' &&
    correo.length <= 100 &&
    !/(^\.|\.\.|\.@)/.test(correo) &&
    /^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i.test(correo)
  );
}
export function claveValida(clave) {
  return typeof clave === 'string' && !!clave.trim() && clave.length >= 4 && clave.length <= 10;
}
export function precioValido(precio) {
  return (
    /^\d{1,12}(\.\d{1,2})?$/.test(String(precio)) &&
    Number.isFinite(Number(precio)) &&
    Number(precio) >= 0
  );
}
export function stockValido(stock) {
  return (
    /^\d+$/.test(String(stock)) &&
    Number(stock) <= 2147483647 &&
    Number.isInteger(Number(stock)) &&
    Number(stock) >= 0
  );
}
export function totalCarrito(items) {
  return items.reduce((suma, item) => suma + Math.round(item.price * 100) * item.quantity, 0) / 100;
}
export function dinero(valor) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 2,
  }).format(valor);
}
export function ayuda(name, value, required) {
  if (!String(value ?? '').trim()) return required ? 'Complete este campo sin dejarlo en blanco.' : '';
  if (name === 'run' && !runValido(value))
    return 'Revise el dígito verificador. Ingrese de 7 a 9 caracteres, sin puntos ni guion.';
  if (name === 'email' && !correoValido(value)) return 'Use @duoc.cl, @profesor.duoc.cl o @gmail.com.';
  if (name === 'password' && !claveValida(value)) return 'Use entre 4 y 10 caracteres.';
  if (name === 'price' && !precioValido(value))
    return 'Ingrese un precio desde 0, con hasta dos decimales.';
  if (['stock', 'criticalStock'].includes(name) && !stockValido(value))
    return 'Ingrese un número entero desde 0.';
  if (name === 'id' && !/^[a-z0-9_-]{3,120}$/i.test(value))
    return 'Use al menos tres letras, números o guiones, sin espacios.';
  if (name === 'image' && !/^(https:\/\/[^\s]+|\/images\/[\w.-]+)$/.test(value))
    return 'Use una URL HTTPS o una ruta como /images/control.svg.';
  if (name === 'birthDate' && value > new Date().toLocaleDateString('sv-SE'))
    return 'La fecha no puede ser futura.';
  return '';
}
