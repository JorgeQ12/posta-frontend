# Integración del Shell con los microfrontends

## Catálogo y capacidades

El [contrato](../../posta-mf-contrato/README.md) define las interfaces que atraviesan la frontera. [ServiciosMfService](../src/app/core/microfrontends/ciclo-de-vida/services/servicios-mf.service.ts) entrega a cada visita su señal de fin. Las visitas de negocio reciben carga e informe de errores HTTP. La tabla recoge las capacidades adicionales.

| Ruta | Entrada | Capacidades adicionales |
|---|---|---|
| [/ingreso](../../posta-login-mf/docs/integracion-shell.md) | `/mf-login/remoteEntry.json` | Ingreso público a través de `acceso`. |
| [/nuevo-envio](../../posta-admision-mf/docs/integracion-shell.md) | `/mf-admision/remoteEntry.json` | Borrador por sesión, confirmaciones, documentos, navegación a Tarifas y recepción de cambios de tarifa. |
| [/ventas](../../posta-ventas-mf/docs/integracion-shell.md) | `/mf-ventas/remoteEntry.json` | Documentos y navegación a Nuevo envío. |
| [/tarifas](../../posta-tarifas-mf/docs/integracion-shell.md) | `/mf-tarifas/remoteEntry.json` | Recepción y publicación de cambios de tarifa. |

## De la descarga al desmontaje

1. El [cargador](../src/app/core/microfrontends/federacion/services/cargador-remoto.service.ts) comparte la misma promesa por identificador y URL del manifiesto. Descarta la entrada fallida para permitir un reintento.
2. El [orquestador](../src/app/core/microfrontends/ciclo-de-vida/services/orquestador-mf.service.ts) crea un nodo y una señal por visita. Verifica el resultado asíncrono de `montar` y entrega la última ruta recibida mediante `actualizar`.
3. La actualización debe devolver `undefined` de forma síncrona. Una URL nueva para la misma visita actualiza la aplicación ya montada.
4. Al retirarla se elimina su nodo, se aborta su señal y se solicita el desmontaje. Un resultado tardío se destruye sin activar la aplicación anterior.

La [carga](../src/app/core/carga/services/carga.service.ts) agrupa operaciones simultáneas. Cada cierre es idempotente. Los [modales](../src/app/core/modales/services/modal.service.ts) se presentan de uno en uno. Un error local permite a la página gestionar su recuperación y un 401 se informa al Shell en ambos ámbitos. Las cancelaciones dejan las confirmaciones sin autorizar.

El [canal de tarifas](../src/app/core/microfrontends/ciclo-de-vida/utils/cambios-tarifa.util.ts) existe mientras la visita lo permite y el navegador admite `BroadcastChannel`. Las aplicaciones conservan la validación de los datos y la API sigue siendo la fuente de la tarifa.
