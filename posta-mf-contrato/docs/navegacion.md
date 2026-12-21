# Navegación

[ServicioNavegacion](../src/models/navegacion/navegacion-shell.model.ts) resuelve los destinos concedidos a cada visita.

| Solicitante | DestinoPortal | Ruta actual del catálogo |
|---|---|---|
| Admisión | `Tarifas` | `/tarifas` |
| Ventas | `NuevoEnvio` | `/nuevo-envio` |

El MF solicita la dirección con `enlace(destino)`. Si obtiene una ruta, la usa en `href` y la entrega junto al clic a `ir(ruta, evento)`. El Shell conserva la apertura nativa con modificadores y comprueba que la visita esté vigente antes de usar el router. Un resultado `false` indica que el router del portal no completó esa navegación.

Si falta el servicio o la dirección es nula, la vista omite el enlace.
