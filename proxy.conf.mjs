import { X509Certificate } from 'node:crypto';
import { Agent } from 'node:https';
import { getCACertificates } from 'node:tls';

const origenLocal = 'https://localhost:4200';
const agente = new Agent({ ca: certificadoLocal() });

/** Evita que OpenSSL elija otro emisor cuando varias herramientas usan el nombre localhost. */
function certificadoLocal() {
  const ahora = new Date();
  const certificados = getCACertificates('system')
    .map((pem) => new X509Certificate(pem))
    .filter(
      (certificado) =>
        certificado.checkHost('localhost') &&
        certificado.validFromDate <= ahora &&
        certificado.validToDate >= ahora,
    );
  const [reciente] = certificados.sort((a, b) => b.validFromDate - a.validFromDate);
  return reciente?.toString();
}

/** Conecta con el perfil HTTPS de Visual Studio y valida su certificado contra el almacén del sistema. */
function proxyPara(origenApi) {
  return {
    target: origenApi,
    secure: true,
    changeOrigin: true,
    agent: agente,

    /** Adapta únicamente el origen del frontend local al que autoriza esta API. */
    bypass(solicitud) {
      if (solicitud.headers.origin === origenLocal) {
        solicitud.headers.origin = origenApi;
      }
    },
  };
}

export default {
  '^/api/v1/sesion(?:[?]|$)': proxyPara('https://localhost:62347'),
  '^/api/v1/(?:tarifas/vigente|envios/cotizacion)(?:[?]|$)': proxyPara('https://localhost:62369'),
  '^/api/v1/(?:ciudades|clientes|envios(?:/[0-9]+)?|reportes/ventas)(?:[?]|$)':
    proxyPara('https://localhost:62192'),
};
