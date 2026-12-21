# Integración de Admisión con el Shell

El [catálogo del Shell](../../posta-shell/src/app/core/microfrontends/catalogo/config/catalogo-mf.config.ts) asocia `posta-admision-mf` con la ruta `/nuevo-envio` y la entrada `/mf/admision/remoteEntry.json`. La [configuración de federación](../federation.config.mjs) expone `./montar` mediante la constante pública de [posta-mf-contrato](../../posta-mf-contrato/src/index.ts).

## Inicio y salida

[montar](../src/app/core/integracion-shell/montar.ts) crea una aplicación por visita. [AppComponent](../src/app/app.component.ts) espera la primera llamada a `actualizar` para presentar el formulario. Durante el registro, `puedeSalir()` devuelve `false` mientras el servidor asigna la guía.

Cuando se retira la vista, la página cancela su confirmación pendiente y conserva la captura si no hay venta confirmada. Tanto `desmontar()` como la revocación de `fin` liberan la raíz de esa visita. El [ciclo de vida](../../posta-mf-contrato/docs/ciclo-de-vida.md) define las firmas correspondientes.

## Capacidades que consume el remoto

| Capacidad | Uso en Admisión |
|---|---|
| `estado` | Recupera y guarda los datos del formulario, el paso y, fuera de la cotización inicial, el último total. Al regresar se vuelve a cotizar. |
| `carga` e `informarErrorHttp` | El [interceptor](../src/app/core/interceptors/admision.interceptor.ts) libera la carga al finalizar o cancelar cada petición. Un GET comunica errores locales. Las escrituras comunican errores globales salvo en segundo plano, donde el aviso es local y se omite la carga. |
| `cambiosTarifa` | Admisión se suscribe a [cambios de tarifa](../../posta-mf-contrato/docs/eventos.md). Aplica los cambios tras una lectura autorizada y omite versiones anteriores. La página revisa la vigencia al recuperar el foco y periódicamente cuando procede. |
| `modales` | Solicita al Shell la [confirmación](../../posta-mf-contrato/docs/modales.md) para limpiar datos o registrar una venta. Una tarifa nueva cancela la decisión de venta pendiente. |
| `navegacion` | Obtiene el enlace a Tarifas y delega el clic al Shell. |
| `documentos` | [Venta confirmada](../src/app/features/nuevo-envio/components/venta-confirmada/venta-confirmada.component.ts) entrega al [visor del Shell](../../posta-mf-contrato/docs/documentos.md) el envío y el tipo de documento elegido. El Shell gestiona la guía, la factura y la impresión. |

## Desarrollo independiente

El [arranque independiente](../src/bootstrap.ts) usa el [proxy local](../proxy.conf.mjs) para las operaciones de `/api/v1`. Sin los servicios del Shell, la captura y la consulta de precios siguen disponibles. Las acciones de limpieza, confirmación de venta e impresión requieren las capacidades correspondientes.
