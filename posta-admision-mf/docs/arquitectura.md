# Arquitectura de Admisión

La página [Nuevo envío](../src/app/features/nuevo-envio/pages/nuevo-envio-page/nuevo-envio-page.component.ts) coordina la cotización, la captura de personas, la revisión y el registro de la venta. Angular crea los tres servicios de dominio por página. Cada visita conserva su propio formulario y sus propias consultas.

## Organización

| Carpeta | Responsabilidad |
|---|---|
| [core](../src/app/core/) | Montaje federado, tokens de la visita e interceptor HTTP. |
| [shared](../src/app/shared/) | Estado vacío, formatos, configuración de iconos y directivas de captura y validación de campos. |
| [features/nuevo-envio](../src/app/features/nuevo-envio/) | Página, componentes, servicios, modelos, validadores, configuración de rutas HTTP y cálculo del envío. |

[Datos de persona](../src/app/features/nuevo-envio/components/datos-persona/) y [selector de opciones](../src/app/features/nuevo-envio/components/selector-opciones/) mantienen junto al componente el estado del cliente y el modelo de opción respectivamente. La [directiva del comprobante](../src/app/features/nuevo-envio/components/venta-confirmada/directives/dialogo-contenido.directive.ts) solo interviene después de recibir la guía.

## Flujo de datos

1. [BorradorEnvioService](../src/app/features/nuevo-envio/services/borrador-envio.service.ts) recupera la captura si supera la [validación del borrador](../src/app/features/nuevo-envio/validators/borrador.validator.ts). Mantiene las medidas en texto y conserva los ceros iniciales de los documentos.
2. [CotizacionService](../src/app/features/nuevo-envio/services/cotizacion.service.ts) comprueba los topes de la tarifa y calcula una [estimación](../src/app/features/nuevo-envio/utils/cotizacion.utils.ts). Al editar el paquete cancela la consulta anterior. Si los valores son válidos, solicita el precio oficial tras 250 ms.
3. [AdmisionService](../src/app/features/nuevo-envio/services/admision.service.ts) consulta el catálogo y los clientes, cotiza y registra. Los [validadores de la API](../src/app/features/nuevo-envio/validators/admision-api.validator.ts) comprueban las respuestas antes de trasladarlas al formulario. Un cliente con respuesta 404 permite la captura manual.
4. Al confirmar, la página comprueba de nuevo la tarifa, el formulario y el total aceptado. Un 409 con un desglose válido exige otra aceptación. Un 422 obliga a revisar el paquete y la tarifa. Al recibir una guía válida, se borra el borrador y se muestra el comprobante.

Consulta también la [integración con el Shell](integracion-shell.md) y el [alcance de los specs](verificacion.md).
