import { existsSync, readFileSync } from 'node:fs';
import { Agent } from 'node:https';

const origenLocal = 'https://localhost:4200';
const servidor = 'https://localhost:7443';
const certificado = [
  process.env.POSTA_CA,
  '../.local/ca.crt',
  '../posta-backend/.local/ca.crt',
].find((ruta) => ruta && existsSync(ruta));

export default {
  '/api/**': {
    target: servidor,
    secure: true,
    changeOrigin: true,
    ...(certificado && { agent: new Agent({ ca: readFileSync(certificado) }) }),

    /** Adapta únicamente el origen de desarrollo autorizado al que esperan las API de Docker. */
    bypass(solicitud) {
      if (solicitud.headers.origin === origenLocal) {
        solicitud.headers.origin = servidor;
      }
    },
  },
};
