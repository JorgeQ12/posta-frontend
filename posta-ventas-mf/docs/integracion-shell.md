# Integración de Ventas con el Shell

El [catálogo del Shell](../../posta-shell/src/app/core/microfrontends/catalogo/config/catalogo-mf.config.ts) registra `posta-ventas-mf` en la ruta protegida `/ventas` y carga `/mf/ventas/remoteEntry.json`. [Native Federation](../federation.config.mjs) expone `./montar` mediante la constante `MODULO_EXPUESTO` del [contrato](../../posta-mf-contrato/docs/integracion.md).

## Ciclo de la visita

1. [montar](../src/app/core/integracion-shell/montar.ts) crea una aplicación con raíz `mf-ventas` dentro del contenedor recibido. El contexto inyectado empieza vacío.
2. La primera llamada a `actualizar` activa la [página](../src/app/app.component.html) e inicia el historial. Las siguientes actualizaciones mantienen la misma instancia y su filtro.
3. Al recibir la señal `fin` o llamar a `desmontar`, el remoto destruye la aplicación, cancela las consultas pendientes y retira su propia raíz. El desmontaje tolera llamadas repetidas.

## Capacidades de la visita

| Servicio | Interacción |
| --- | --- |
| `carga.iniciar` | El [interceptor](../src/app/core/interceptors/ventas.interceptor.ts) registra las consultas de `/api/v1/` y libera cada operación al completarse, fallar o cancelarse. |
| `informarErrorHttp` | Comunica el estado con aviso `local` mientras la visita siga activa. La página presenta el mensaje y la opción de reintentar cuando corresponda. |
| `navegacion` | Resuelve `DestinoPortal.NuevoEnvio` y recibe el clic del enlace. La página solo lo muestra si obtiene una ruta. |
| `documentos.abrir` | Recibe la hoja inicial y el envío con su cobro histórico. El Shell administra el visor y la impresión. |

La [página de Ventas](../src/app/features/ventas/pages/ventas-page/ventas-page.component.ts) descarta respuestas de una visita revocada. Al resolverse la promesa del [visor](../../posta-mf-contrato/docs/documentos.md), devuelve el foco al elemento de origen si sigue conectado y la visita continúa activa. La resolución indica el cierre del visor o el fin de la visita.

## Ejecución independiente

El [arranque independiente](../src/bootstrap.ts) muestra el historial directamente y utiliza el [proxy de desarrollo](../proxy.conf.mjs) para el reporte y el detalle de envíos. Al faltar los servicios del Shell se omite el enlace de Nuevo envío y las dos acciones de impresión permanecen deshabilitadas.

Véanse la [arquitectura de consultas](arquitectura.md) y las [especificaciones](verificacion.md).
