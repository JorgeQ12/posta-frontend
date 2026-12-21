# Arquitectura del Shell

El Shell es la aplicación anfitriona de Posta. El [orquestador](../src/app/core/microfrontends/ciclo-de-vida/services/orquestador-mf.service.ts) es un servicio del Shell. Cada contenedor crea uno para administrar su propia visita.

## Arranque y navegación

[main.ts](../src/main.ts) abre el diálogo de carga definido en [index.html](../src/index.html), inicializa Native Federation y entrega el runtime al [arranque de Angular](../src/bootstrap.ts). Si falla el inicio, se ofrece recargar el portal. Si falla un remoto después de arrancar, el [contenedor](../src/app/layout/components/contenedor-mf/contenedor-mf.component.ts) permite reintentar ese montaje.

La [configuración de rutas](../src/app/core/config/rutas.config.ts) define los destinos. El [catálogo](../src/app/core/microfrontends/catalogo/config/catalogo-mf.config.ts) vincula cada uno a una identidad y un manifiesto. El [router](../src/app/app.routes.ts) entrega la definición seleccionada como dato de ruta. Los parámetros de consulta quedan fuera de la selección del remoto.

| Carpeta | Responsabilidad |
|---|---|
| [core/autenticacion](../src/app/core/autenticacion/) | Recuperar, validar y cerrar la cuenta. Controlar el acceso a las páginas protegidas. |
| [core/microfrontends](../src/app/core/microfrontends/) | Catálogo, federación, guard de salida, montaje y servicios autorizados por visita. |
| [core/carga](../src/app/core/carga/) y [core/interceptors](../src/app/core/interceptors/) | Combinar navegación, montaje y operaciones HTTP en un indicador. |
| [core/modales](../src/app/core/modales/) y [core/documentos](../src/app/core/documentos/) | Mantener las solicitudes activas y resolverlas al cerrar la página o la visita. |
| [features/acceso](../src/app/features/acceso/) y [features/microfrontend](../src/app/features/microfrontend/) | Componer la página pública y la página de negocio con el mismo contenedor. |
| [layout](../src/app/layout/) | Alojar la barra de navegación, la salida protegida, el contenedor y el visor. |
| [shared/components](../src/app/shared/components/) | Mostrar el estado vacío, el diálogo común y los componentes de documentos. |

## Sesión y operaciones pendientes

El [guard de sesión](../src/app/core/autenticacion/guards/sesion.guard.ts) reutiliza la identidad vigente o consulta Seguridad. Cuando falla la recuperación, dirige a Login. Un 401 de un MF revoca únicamente la cuenta que abrió la visita. Al cambiar la identidad, el [servicio de sesión](../src/app/core/autenticacion/services/sesion.service.ts) cancela las solicitudes pendientes y protege la nueva sesión frente a respuestas tardías.

El [guard de salida](../src/app/core/microfrontends/catalogo/guards/salida-mf.guard.ts) consulta al MF si la sesión sigue activa. El registro de una venta puede bloquear la salida. La pérdida de la sesión permite abandonar la página.

Consulta [integración con los MF](integracion-mf.md), [documentos](documentos.md) y [verificación](verificacion.md).
