import { TipoDocumentoVenta } from 'posta-mf-contrato';
import { describe, expect, it } from 'vitest';
import { documentoVenta } from '../testing/documento.fixture';
import { DocumentosService } from './documentos.service';

describe('DocumentosService', () => {
  it('conserva el documento vigente y descarta cierres de una visita anterior', async () => {
    const servicio = new DocumentosService();
    const fin = new AbortController().signal;
    const guia = servicio.abrir(documentoVenta(), fin);
    const inicial = servicio.actual()!;
    const factura = documentoVenta(TipoDocumentoVenta.Factura);
    await servicio.abrir(factura, fin);
    expect(servicio.actual()).toBe(inicial);
    inicial.cerrar();
    await guia;
    const siguiente = servicio.abrir(factura, fin);
    inicial.cerrar();
    expect(servicio.actual()?.vista).toBe(factura);
    servicio.actual()!.cerrar();
    await siguiente;
    expect(servicio.actual()).toBeNull();
  });

  it('cierra el visor y rechaza nuevas aperturas al retirar la visita', async () => {
    const servicio = new DocumentosService();
    const visita = new AbortController();
    const apertura = servicio.abrir(documentoVenta(), visita.signal);
    visita.abort();
    await apertura;
    await servicio.abrir(documentoVenta(), visita.signal);
    expect(servicio.actual()).toBeNull();
  });
});
