# Verificación de Ventas

## Compilación

Con las dependencias instaladas, desde `posta-ventas-mf` se puede compilar el contrato local, la aplicación y las especificaciones por separado.

```sh
npm --prefix ../posta-mf-contrato run build
npm run build
npm run build:specs
```

Los [scripts del proyecto](../package.json) usan Angular para la aplicación y `ngc --project tsconfig.spec.json --noEmit` para revisar los tipos y las plantillas de las especificaciones. Estos comandos no ejecutan Vitest ni comprueban la integración con el Shell o Admisión.

## Especificaciones por responsabilidad

| Archivo | Escenarios descritos |
| --- | --- |
| [Entrada independiente](../src/app/app.component.spec.ts) | Consulta inicial del historial al abrir Ventas fuera del Shell. |
| [Montaje](../src/app/core/integracion-shell/montar.spec.ts) | Activación diferida, actualización de la misma instancia, cancelación previa y desmontaje repetido. |
| [Interceptor](../src/app/core/interceptors/ventas.interceptor.spec.ts) | Carga global, propagación local de errores, cancelación y aislamiento de recursos ajenos a la API. |
| [Guía](../src/app/features/ventas/validators/guia.validator.spec.ts) | Formato decimal, prefijos, primer consecutivo y precisión del límite superior. |
| [Adaptador](../src/app/features/ventas/mappers/pagina-de-envio.mapper.spec.ts) | Conversión del envío a una fila con sus datos históricos. |
| [Servicio](../src/app/features/ventas/services/ventas.service.spec.ts) | Parámetros del historial, espera al escribir, cancelación, paginación, fallos y reutilización del detalle exacto. |
| [Estado vacío](../src/app/features/ventas/components/estado-vacio/estado-vacio.component.spec.ts) | Proyección separada del mensaje y de la acción de recuperación. |
| [Listado](../src/app/features/ventas/components/listado-ventas/listado-ventas.component.spec.ts) | Fecha colombiana, guía completa, límites de paginación y selección de documentos. |
| [Página](../src/app/features/ventas/pages/ventas-page/ventas-page.component.spec.ts) | Filtro y autocompletado, reintento del historial, navegación y apertura de la factura, revocación y destrucción de la visita. |

El [juego de datos sintéticos](../src/app/features/ventas/testing/ventas.fixture.ts) representa una misma venta en el reporte y en el detalle. Las especificaciones de página, servicio e interceptor controlan las respuestas con `HttpTestingController`. Para interpretar el alcance de los casos, consulta la [arquitectura](arquitectura.md) y el [ciclo de la visita](integracion-shell.md).

## Cobertura unitaria

Desde `posta-ventas-mf`, ejecuta `npm run test:cobertura`. El informe se guarda en `coverage/posta-ventas-mf/index.html` y el resumen en `coverage/posta-ventas-mf/coverage-summary.json`. La [configuración de Angular](../angular.json) incluye las entradas de producción y excluye los specs y sus auxiliares.

Los casos incluyen inicio independiente, validación del filtro, consulta de detalle y recuperación tras un error. El [spec de arranque](../src/main.spec.ts) simula la inicialización de la federación y el fallo de Angular para comprobar que se ofrece un reintento.
