import qrcode from 'qrcode-generator';
import { FORMATO } from '../../../../constants/formato.constants';
import { FORMATO_IMPRESION } from '../../constants/vista-documento.constants';

/** Genera un trazado SVG de la guía y el importe para el QR de muestra, sin datos personales. */
export function codigoQr(numeroGuia: string, total: number) {
  const importe = total.toLocaleString(FORMATO.idioma, {
    minimumFractionDigits: FORMATO_IMPRESION.decimales,
    maximumFractionDigits: FORMATO_IMPRESION.decimales,
  });
  const datos = `${FORMATO_IMPRESION.marca} (demo)\nGuía ${numeroGuia}\nTotal ${FORMATO.moneda} ${importe}`;
  const qr = qrcode(0, 'M');
  // El modo Byte recibe un carácter por byte. Codificamos primero las tildes en UTF-8.
  qr.addData(String.fromCharCode(...new TextEncoder().encode(datos)), 'Byte');
  qr.make();

  // Un solo trazado vectorial con cuatro módulos de margen para imprimir en A4.
  const lado = qr.getModuleCount();
  let trazado = '';
  for (let fila = 0; fila < lado; fila++) {
    for (let columna = 0; columna < lado; columna++) {
      if (qr.isDark(fila, columna)) trazado += `M${columna} ${fila}h1v1h-1z`;
    }
  }
  return { trazado, vista: `-4 -4 ${lado + 8} ${lado + 8}` };
}
