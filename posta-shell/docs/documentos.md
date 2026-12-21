# Visor e impresión de documentos

Admisión entrega el envío registrado y Ventas entrega el detalle histórico. Ambos solicitan `documentos.abrir` con el [tipo y los datos de la venta](../../posta-mf-contrato/src/models/documentos/documentos-shell.model.ts). Los valores corresponden al momento de la venta.

El [servicio](../src/app/core/documentos/services/documentos.service.ts) mantiene una sola apertura. El [layout protegido](../src/app/layout/shell-layout/shell-layout.component.html) presenta el [visor](../src/app/shared/components/documentos/components/vista-documento/vista-documento.component.ts). Al cerrar o retirar la visita se libera la referencia y termina la promesa. Una solicitud simultánea deja visible el documento original.

| Componente | Datos que presenta |
|---|---|
| [Formato común](../src/app/shared/components/documentos/components/formato-documento/) | Fecha en Colombia, total en COP e identificación de la hoja. |
| [Guía](../src/app/shared/components/documentos/components/guia/) | Trayecto, personas, paquete y código de barras Code 39 del consecutivo. |
| [Factura](../src/app/shared/components/documentos/components/factura/) | Remitente, conceptos del cobro y QR con el número de guía y el total. |

El usuario puede cambiar de hoja dentro del visor. La acción Imprimir invoca `window.print()` en el Shell. Los [estilos de impresión](../src/styles/impresion.css) aíslan la hoja seleccionada. Los MF abiertos de manera independiente carecen de esta capacidad.
