import { proxyApi } from '../proxy-api.mjs';

const puerto = 4203;

export default {
  '^/api/v1/(?:envios/[0-9]+|reportes/ventas)(?:[?]|$)': proxyApi(puerto, 62192),
};
