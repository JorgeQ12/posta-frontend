# Confirmaciones y avisos

El Shell decide cuándo presentar cada solicitud y devuelve un [ResultadoModal](../src/enums/modales/resultado-modal.enum.ts). Admisión conserva los datos del envío mientras espera la respuesta.

```ts
import { ResultadoModal, TipoModal, type ServiciosShell } from 'posta-mf-contrato';

async function confirmarLimpieza(servicios: ServiciosShell): Promise<boolean> {
  if (!servicios.modales || servicios.fin?.aborted) return false;
  const resultado = await servicios.modales.mostrar({
    tipo: TipoModal.Confirmacion,
    titulo: '¿Limpiar los datos del envío?',
    texto: 'Se borrarán los datos del envío actual.',
    etiquetaConfirmar: 'Limpiar datos',
    icono: 'borrador',
  });
  return resultado === ResultadoModal.Confirmado && !servicios.fin?.aborted;
}
```

Al confirmar una venta, Admisión puede pasar una segunda señal de cancelación si cambia la tarifa. Antes de registrar comprueba la cotización y la vigencia de la visita. La ausencia de servicio, la cancelación y el cierre conservan los datos sin autorizar la operación.

Los interceptores comunican el estado y el alcance mediante `informarErrorHttp`. El Shell procesa el vencimiento en ambos alcances y presenta un aviso de conexión o de servicio solo para `global`. Los errores de campo y conflictos permanecen en la pantalla correspondiente.
