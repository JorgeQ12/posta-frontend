# Arquitectura de Ventas

Ventas consulta el historial de Admisión y recupera el detalle registrado de cada envío. La [página de Ventas](../src/app/features/ventas/pages/ventas-page/ventas-page.component.ts) crea su propia instancia de [VentasService](../src/app/features/ventas/services/ventas.service.ts). Al destruirla se cancelan la espera de escritura y la consulta pendiente.

## Organización

| Directorio | Responsabilidad |
| --- | --- |
| [core/integracion-shell](../src/app/core/integracion-shell) | Montaje de Angular y tokens para el contexto y los servicios de la visita. |
| [core/interceptors](../src/app/core/interceptors) | Comunicación de carga y errores HTTP con el Shell. |
| [features/ventas/pages/ventas-page](../src/app/features/ventas/pages/ventas-page) | Filtro, mensajes de validación, recuperación de errores y apertura de documentos. |
| [features/ventas/components](../src/app/features/ventas/components) | Listado con paginación y estado vacío con acciones proyectadas por la página. |
| [features/ventas/models](../src/app/features/ventas/models) | Respuestas de Admisión, consultas y errores de la página. |
| [shared](../src/app/shared) | Configuración local de iconos, idioma y formatos de presentación. |

## Historial y búsqueda

Los [límites de consulta](../src/app/features/ventas/constants/consulta-ventas.constants.ts) y la [validación de la guía](../src/app/features/ventas/validators/guia.validator.ts) mantienen el consecutivo como texto hasta `9223372036854775807` para conservar todos sus dígitos.

| Acción | Consulta |
| --- | --- |
| Abrir Ventas o limpiar el campo | `GET /api/v1/reportes/ventas` con `pagina=1` y `tamano=6`. |
| Escribir uno o dos dígitos válidos | Cancelar la consulta y mostrar la indicación de longitud mínima. |
| Escribir desde tres dígitos válidos | Esperar 300 ms desde el último cambio y añadir `prefijoGuia` al reporte. |
| Confirmar el filtro | Pedir `GET /api/v1/envios/{numeroGuia}` a partir de `1000001`. Para un valor inferior con al menos tres dígitos válidos, pedir el reporte inmediatamente. |
| Cambiar de página | Mantener el prefijo y pedir el número de página seleccionado. |
| Abrir guía o factura | Obtener el detalle conservando el reporte. Una coincidencia exacta ya contiene los datos de ambas hojas. |

El [adaptador del detalle](../src/app/features/ventas/mappers/pagina-de-envio.mapper.ts) presenta una coincidencia exacta como una sola fila. El servicio conserva el envío completo para el [visor del Shell](integracion-shell.md). Un fallo de reporte permite reintentar la misma página. Si falla la consulta de un documento desde el listado, las filas siguen disponibles.

Consulta la [guía de verificación](verificacion.md) para ubicar las especificaciones de cada flujo.
