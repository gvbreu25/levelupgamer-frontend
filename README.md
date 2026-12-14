# Level Up Gamer · Tienda

DSY1104 · proyecto individual de React, JavaScript, Bootstrap, React Router y Axios. Catálogo y compras de demostración. No se efectúan cobros.

## Arranque en Windows

1. Con JDK 21, Maven y XAMPP, prepara el [backend](https://github.com/gvbreu25/levelupgamer-backend) según su README. El SQL de creación y las variables privadas pertenecen al servidor. Confirma que http://localhost:8080/api/v1/productos devuelve JSON.
2. Abre esta carpeta en VS Code. Usa Node 22 LTS reciente o 24 LTS, npm y Chrome. Desde la terminal de la carpeta de package.json ejecuta lo siguiente.

```powershell
npm.cmd ci
npm.cmd run dev -- --host localhost --strictPort
```

3. Abre http://localhost:5173. Usa localhost en ambos servicios. VITE_API_URL se define en .env.development y apunta a http://localhost:8080/api/v1. Nunca pongas secretos en variables VITE_.
4. Para compilar y probar abre otra terminal y ejecuta `npm.cmd run build` y `npm.cmd test`. Karma arranca ChromeHeadless y genera el informe en coverage. Si no detecta Chrome, define CHROME_BIN con la ruta local de chrome.exe.

## Navegación

El cliente compra y consulta pedidos propios. El vendedor consulta productos y pedidos. El administrador gestiona el catálogo, inventario, usuarios y mensajes. El servidor comprueba los permisos. El carrito se conserva en localStorage y la sesión usa una cookie HttpOnly.

El arreglo de regiones y comunas proviene del Anexo 2 de DSY1104, Duoc UC. Se sigue el tutorial de EA3 sobre Axios. Desarrollo individual con asistencia de IA para revisión, implementación y pruebas.

## Alcance de las pruebas

Las pruebas de src/tests montan componentes y rutas en Chrome. Flujos.spec.jsx usa respuestas simuladas de Axios para aislar la interfaz. Las comprobaciones de integración requieren el servidor en ejecución. Para reproducirlas, crea una categoría como administrador y un producto de stock 2 con umbral 1. Compra una unidad como cliente y confirma que aparece en Gestión > Stock crítico. El vendedor puede abrir la boleta pero no editar el producto. Retira el artículo y verifica que la boleta permanezca en Mis pedidos.

El video de Nosotros muestra un recorrido sin audio con datos ficticios de una ejecución de prueba. Las cuentas, precios e inventario iniciales son de demostración. La región y la comuna se validan también en el servidor.
