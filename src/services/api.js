import axios from 'axios';
export const cliente = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
  timeout: 8000,
  withCredentials: true,
});
function tokenCsrf() {
  const cookie = document.cookie.split('; ').find((item) => item.startsWith('XSRF-TOKEN='));
  return cookie ? decodeURIComponent(cookie.substring(11)) : '';
}
export async function api(path, method = 'GET', body) {
  try {
    if (method === 'GET') {
      const { data } = await cliente.get(path);
      return data;
    }
    await cliente.get('/auth/csrf');
    const config = { headers: { 'X-XSRF-TOKEN': tokenCsrf() } };
    let response;
    if (method === 'POST') response = await cliente.post(path, body, config);
    if (method === 'PUT') response = await cliente.put(path, body, config);
    if (method === 'DELETE') response = await cliente.delete(path, config);
    return response.status === 204 ? null : response.data;
  } catch (error) {
    const status = error.response?.status;
    if (status === 401 && path !== '/auth/login') window.dispatchEvent(new Event('sesion-vencida'));
    const message = error.response?.data?.message;
    throw new Error(
      message ||
        (status === 401
          ? 'Inicie sesión.'
          : status === 403
            ? 'Acceso denegado.'
            : status
              ? 'Error HTTP ' + status
              : 'No se pudo conectar con la API.'),
    );
  }
}
