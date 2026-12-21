import { CAMPOS_CONTACTO, PASO, UNIDAD } from '../constants/nuevo-envio.constants';
import type { BorradorEnvio } from '../models/nuevo-envio.model';
import { esObjeto, tieneIdentificacion } from './admision-api.validator';

function persona(valor: unknown): valor is BorradorEnvio['datos']['remitente'] {
  return (
    tieneIdentificacion(valor) && CAMPOS_CONTACTO.every((campo) => typeof valor[campo] === 'string')
  );
}

/** Solo recupera el formato de Admisión. Los campos pueden estar incompletos durante la edición. */
export function esBorrador(valor: unknown): valor is BorradorEnvio {
  if (!esObjeto(valor) || !esObjeto(valor['datos'])) {
    return false;
  }
  const datos = valor['datos'];
  const paquete = datos['paquete'];
  return (
    Object.values(PASO).some((paso) => paso === valor['paso']) &&
    typeof valor['editando'] === 'boolean' &&
    (valor['ultimoTotal'] === null || Number.isFinite(valor['ultimoTotal'])) &&
    persona(datos['remitente']) &&
    persona(datos['destinatario']) &&
    esObjeto(paquete) &&
    Object.values(UNIDAD).some((unidad) => unidad === paquete['unidad']) &&
    (paquete['valorDeclarado'] === null || Number.isSafeInteger(paquete['valorDeclarado'])) &&
    ['peso', 'largo', 'ancho', 'alto'].every((campo) => typeof paquete[campo] === 'string')
  );
}
