# Guía y factura

[ServicioDocumentos](../src/models/documentos/documentos-shell.model.ts) recibe la hoja inicial y el envío registrado. Admisión aporta la respuesta de la venta. Ventas aporta el detalle histórico de la guía y conserva el filtro y la página.

```ts
import { TipoDocumentoVenta, type EnvioDocumento, type ServiciosShell } from 'posta-mf-contrato';

async function abrirGuia(servicios: ServiciosShell, envio: EnvioDocumento) {
  if (!servicios.documentos || servicios.fin?.aborted) return;
  await servicios.documentos.abrir({ tipo: TipoDocumentoVenta.Guia, envio });
}
```

El Shell permite alternar las dos hojas, genera los códigos y abre el diálogo de impresión a petición del operador. El número de guía se mantiene como texto. La factura usa los importes registrados y el QR incluye la marca, la guía y el total.

La promesa termina al cerrar el visor o retirar la visita. Su resolución no confirma una impresión física. El consumidor recupera el foco solo si sigue activo. Si falta la capacidad, las acciones de impresión quedan deshabilitadas.
