import { proxyApi } from '../proxy-api.mjs';

const puerto = 4204;

export default {
  '^/api/v1/tarifas/vigente(?:[?]|$)': proxyApi(puerto, 62369),
};
