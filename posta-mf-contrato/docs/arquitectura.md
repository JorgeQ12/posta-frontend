# Arquitectura del contrato

El paquete [posta-mf-contrato](../package.json) define el intercambio entre una aplicación Angular anfitriona y cuatro remotos. La [entrada pública](../src/index.ts) exporta tipos, cinco enums, la constante de federación y el validador de montaje.

| Responsable | Recurso propio | Límite |
|---|---|---|
| Contrato | Formas de datos y firmas TypeScript | Carece de dependencias de Angular, estado y transporte HTTP. |
| Shell | Catálogo, sesión y recursos de la visita | Decide qué puede hacer cada instancia y revoca sus capacidades al retirarla. |
| MF | Aplicación, formularios y datos de dominio | Usa la API pública y destruye únicamente su propia raíz. |

## Capacidades por visita

| MF | Servicios concedidos por Posta |
|---|---|
| Login | `fin` y `acceso` |
| Admisión | `fin`, `carga`, `informarErrorHttp`, `modales`, `navegacion`, `estado`, `documentos` y suscripción a `cambiosTarifa` |
| Ventas | `fin`, `carga`, `informarErrorHttp`, `navegacion` y `documentos` |
| Tarifas | `fin`, `carga`, `informarErrorHttp` y suscripción y publicación mediante `cambiosTarifa` |

El canal de tarifas depende del soporte del navegador. Las propiedades de [ServiciosShell](../src/models/servicios/servicios-shell.model.ts) son opcionales para que cada instancia reciba solo las capacidades que utiliza.

## Organización

Agrupa modelos y enums por responsabilidad. El contexto y el montaje pertenecen a `models/ciclo-de-vida`. La composición de capacidades se define en `models/servicios`. Las constantes de federación y los validadores tienen sus propias carpetas. Cada spec acompaña al archivo correspondiente.

La ruta del catálogo y el menú se resuelven en el Shell. El contrato de Posta no intercambia un menú declarado por los remotos.
