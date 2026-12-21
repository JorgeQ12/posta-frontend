import { proxyApi } from '../proxy-api.mjs';

const puerto = 4202;

export default {
  '^/api/v1/(?:tarifas/vigente|envios/cotizacion)(?:[?]|$)': proxyApi(puerto, 62369),
  '^/api/v1/(?:ciudades|clientes|envios)(?:[?]|$)': proxyApi(puerto, 62192),
};
