# Verificación de Admisión

## Compilación

Desde la carpeta de este proyecto, con las dependencias instaladas y el contrato compilado, los [scripts](../package.json) permiten compilar por separado la aplicación y los specs.

| Comando | Alcance |
|---|---|
| `npm run build` | Compila la aplicación y la entrada federada. [tsconfig.app.json](../tsconfig.app.json) excluye los specs y los datos de ejemplo. |
| `npm run build:specs` | Compila los specs con Angular y [tsconfig.spec.json](../tsconfig.spec.json) sin emitir archivos ni ejecutar casos. |

## Casos especificados

Los archivos `*.spec.ts` acompañan al código que describen. Los [datos de ejemplo](../src/app/features/nuevo-envio/testing/admision.fixture.ts) relacionan una captura en centímetros, su paquete en metros, la tarifa y el cobro esperado.

| Área | Casos de referencia |
|---|---|
| [Montaje](../src/app/core/integracion-shell/montar.spec.ts) y [raíz](../src/app/app.component.spec.ts) | Revocación previa, independencia de visitas, activación diferida y bloqueo de salida. |
| [Interceptor](../src/app/core/interceptors/admision.interceptor.spec.ts) y [transporte](../src/app/features/nuevo-envio/services/admision.service.spec.ts) | Cancelación, avisos locales y globales, búsquedas por documento, validación y segundo plano. |
| [Validadores](../src/app/features/nuevo-envio/validators/) y [estimación](../src/app/features/nuevo-envio/utils/cotizacion.utils.spec.ts) | Captura parcial, identificaciones, decimales, topes y tramos de recargo. |
| [Borrador](../src/app/features/nuevo-envio/services/borrador-envio.service.spec.ts) y [cotización](../src/app/features/nuevo-envio/services/cotizacion.service.spec.ts) | Restauración de la revisión, intercambio de personas, cambio de unidad y actualizaciones concurrentes de tarifa. |
| [Página](../src/app/features/nuevo-envio/pages/nuevo-envio-page/nuevo-envio-page.component.spec.ts) | Cancelación, ausencia de confirmaciones, registro único y contrapropuesta del servidor. |
| [Componentes de captura y revisión](../src/app/features/nuevo-envio/components/) y [controles compartidos](../src/app/shared/) | Interacción con los campos, proyección del estado vacío, errores, comprobante y solicitudes al visor. |

La compilación comprueba tipos y plantillas. La ejecución de las aserciones, la integración con la API y la revisión visual en el Shell son verificaciones independientes.

## Cobertura unitaria

Desde `posta-admision-mf`, ejecuta `npm run test:cobertura`. El informe se guarda en `coverage/posta-admision-mf/index.html` y el resumen en `coverage/posta-admision-mf/coverage-summary.json`. La [configuración de Angular](../angular.json) incluye las entradas de producción y excluye los specs y sus auxiliares.

Los casos incluyen inicio independiente, filtro de ciudades, consultas canceladas, cambios de tarifa, validación y registro. El [spec de arranque](../src/main.spec.ts) simula la inicialización de la federación y el fallo de Angular para comprobar que se ofrece un reintento.
