import { proxyApi } from '../proxy-api.mjs';

const puerto = 4200;

// Solo desarrollo. Cada servidor de Angular emite su propio certificado para localhost.
function recursosLocales(nombre, puertoMf) {
  return {
    target: 'https://localhost:' + puertoMf,
    secure: false,
    changeOrigin: true,
    rewrite: (ruta) => ruta.substring(('/mf-' + nombre).length),
  };
}

export default {
  '^/mf-login/': recursosLocales('login', 4201),
  '^/mf-admision/': recursosLocales('admision', 4202),
  '^/mf-ventas/': recursosLocales('ventas', 4203),
  '^/mf-tarifas/': recursosLocales('tarifas', 4204),
  '^/api/v1/sesion(?:[?]|$)': proxyApi(puerto, 62347),
  '^/api/v1/(?:tarifas/vigente|envios/cotizacion)(?:[?]|$)': proxyApi(puerto, 62369),
  '^/api/v1/(?:ciudades|clientes|envios(?:/[0-9]+)?|reportes/ventas)(?:[?]|$)':
    proxyApi(puerto, 62192),
};
