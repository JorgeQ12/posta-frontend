import { ResultadoModal, TipoModal } from 'posta-mf-contrato';
import { describe, expect, it } from 'vitest';
import { ModalService } from './modal.service';

const solicitud = {
  tipo: TipoModal.Confirmacion,
  titulo: 'Confirmar venta',
  texto: '¿Registrar el envío?',
  etiquetaConfirmar: 'Registrar',
  icono: 'paquete',
} as const;

describe('ModalService', () => {
  it('presenta las solicitudes en orden y descarta las pendientes al salir', async () => {
    const modales = new ModalService();
    const primera = modales.mostrar(solicitud);
    const segunda = modales.mostrar({ ...solicitud, titulo: 'Otra' });
    expect(modales.visibles()).toHaveLength(1);
    const activa = modales.visibles()[0]!;
    activa.responder(true);
    activa.responder(true);
    expect(await primera).toBe(ResultadoModal.Confirmado);
    expect(modales.visibles()[0]?.solicitud).toMatchObject({ titulo: 'Otra' });
    modales.cerrar();
    expect(await segunda).toBe(ResultadoModal.Cancelado);
    expect(modales.visibles()).toHaveLength(0);
  });

  it('una cancelación revoca incluso una confirmación visible', async () => {
    const modales = new ModalService();
    const fin = new AbortController();
    const respuesta = modales.mostrar(solicitud, fin.signal);
    const pendiente = modales.visibles()[0]!;
    fin.abort();
    pendiente.responder(true);
    expect(await respuesta).toBe(ResultadoModal.Cancelado);
    expect(modales.visibles()).toHaveLength(0);
  });

  it('agrupa fallos de servidor y mantiene separado el aviso de conexión', async () => {
    const modales = new ModalService();
    const error = (estado: number) => modales.mostrar({ tipo: TipoModal.Error, estado });
    const fallo = error(500);
    expect(await error(503)).toBe(ResultadoModal.Cerrado);
    const conexion = error(0);
    modales.visibles()[0]!.responder();
    expect(await fallo).toBe(ResultadoModal.Cerrado);
    expect(modales.visibles()[0]?.solicitud).toMatchObject({ motivo: 'conexion' });
    modales.cerrar();
    expect(await conexion).toBe(ResultadoModal.Cerrado);
  });
});
