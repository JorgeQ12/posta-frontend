# Integración de Tarifas con el Shell

El [catálogo del Shell](../../posta-shell/src/app/core/microfrontends/catalogo/config/catalogo-mf.config.ts) registra `posta-tarifas-mf` en `/tarifas` y carga `/mf/tarifas/remoteEntry.json`. La [configuración de federación](../federation.config.mjs) expone [montar](../src/app/core/integracion-shell/montar.ts) con la clave `./montar` definida en el [contrato](../../posta-mf-contrato/src/constants/contrato.constants.ts).

## Ciclo de la visita

1. El Shell entrega contenedor, contexto y servicios. El MF comprueba la señal de fin y crea una aplicación Angular con su propia raíz `mf-tarifas`.
2. La primera llamada a `actualizar(contexto)` activa la [página](../src/app/app.component.html) y dispara la consulta de la tarifa. Las siguientes actualizaciones conservan la página, su versión y el borrador.
3. Al abortar la visita o llamar a `desmontar()`, el MF destruye su aplicación y retira su raíz. El servicio deja de escuchar los cambios y Angular cancela las solicitudes pendientes. El desmontaje se puede repetir.

## Capacidades de la visita

| Servicio del contrato | Uso en Tarifas |
| --- | --- |
| [carga](../../posta-mf-contrato/docs/carga.md) | El [interceptor](../src/app/core/interceptors/tarifas.interceptor.ts) inicia la carga para solicitudes a la API y la libera al terminar, fallar o cancelar. |
| [informarErrorHttp](../../posta-mf-contrato/src/models/servicios/servicios-shell.model.ts) | Un rechazo de lectura se informa como `local` y el de escritura como `global`. El Shell coordina la sesión y los avisos. La página conserva la recuperación correspondiente al error. |
| [fin](../../posta-mf-contrato/docs/ciclo-de-vida.md) | Revoca el montaje e impide nuevas llamadas a la API y avisos tardíos de esta visita. |
| [cambiosTarifa](../../posta-mf-contrato/docs/eventos.md) | El Shell mantiene el canal. Tarifas recibe cambios y puede publicar la respuesta de un guardado validado. |

Durante una consulta, el [servicio de Tarifas](../src/app/features/tarifas/services/tarifas.service.ts) reserva el aviso válido de mayor versión hasta recibir una respuesta autorizada. Si la lectura falla, descarta el aviso. Después de la consulta acepta versiones superiores, marca un conflicto si hay edición e ignora los avisos durante el guardado. Sin canal disponible, la API sigue siendo la fuente de datos.

## Desarrollo independiente

[bootstrap.ts](../src/bootstrap.ts) inicia la página de inmediato con el marco local de [AppComponent](../src/app/app.component.ts) y el cliente HTTP básico. El [proxy](../proxy.conf.mjs) dirige el recurso vigente a la API durante el desarrollo en el puerto 4204. El Shell proporciona el indicador global, los avisos de sesión y el canal entre pestañas al montar el MF en el portal.

Consulta la [arquitectura](arquitectura.md) y las [especificaciones de montaje y HTTP](verificacion.md).
