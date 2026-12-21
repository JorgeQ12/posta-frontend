import { X509Certificate } from 'node:crypto';
import { Agent } from 'node:https';
import { getCACertificates } from 'node:tls';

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
export function proxyApi(puertoLocal, puertoApi) {
  const origenLocal = 'https://localhost:' + puertoLocal;
  const origenApi = 'https://localhost:' + puertoApi;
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
