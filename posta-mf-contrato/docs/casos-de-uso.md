# Cómo elegir la capacidad

| Acción | Punto de entrada | Dónde continúa el flujo |
|---|---|---|
| Montar y activar una pantalla | `montar` y `actualizar` | [Ciclo de vida](ciclo-de-vida.md) |
| Enviar las credenciales del formulario | `acceso.ingresar` | [Ingreso](acceso.md) |
| Indicar una consulta interactiva | `carga.iniciar` | [Carga](carga.md) |
| Resolver un enlace entre aplicaciones | `navegacion.enlace` y `navegacion.ir` | [Navegación](navegacion.md) |
| Recuperar o guardar un envío en curso | `estado.leer` y `estado.guardar` | [Sesión](sesion.md) |
| Confirmar una venta o indicar un error HTTP | `modales.mostrar` o `informarErrorHttp` | [Modales](modales.md) |
| Mostrar la venta original para imprimir | `documentos.abrir` | [Documentos](documentos.md) |
| Comunicar una tarifa guardada | `cambiosTarifa.publicar` y `cambiosTarifa.suscribir` | [Eventos](eventos.md) |
