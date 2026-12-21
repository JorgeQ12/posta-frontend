# Arquitectura de Tarifas

[TarifasPageComponent](../src/app/features/tarifas/pages/tarifas-page/tarifas-page.component.ts) es la única página del MF. Consulta la tarifa vigente, permite editarla y confirma el guardado. La página provee una instancia de [TarifasService](../src/app/features/tarifas/services/tarifas.service.ts) por visita. Cambiar de modo mantiene esa instancia. Salir de la página cancela las solicitudes pendientes y retira la suscripción a cambios.

## Responsabilidades

| Ubicación | Responsabilidad |
| --- | --- |
| [core](../src/app/core) | Montaje, inyección del contexto y de los servicios de la visita, coordinación de carga y errores HTTP con el Shell. |
| [features/tarifas](../src/app/features/tarifas) | Página, estados de consulta y edición, recurso HTTP, versión vigente y validación de las respuestas. |
| [Formulario de tarifa](../src/app/features/tarifas/components/formulario-tarifa) | Borrador reactivo, conversión de unidades, manejo de entradas, validación y ajuste de rangos. |
| [Estado vacío](../src/app/features/tarifas/components/estado-vacio) | Título, ilustración, explicación y acción de reintento que proporciona la página. |
| [shared](../src/app/shared) | Configuración local de iconos y formatos de presentación. |

## Consulta y edición

El [recurso vigente](../src/app/features/tarifas/config/endpoints-tarifas.config.ts) usa `GET` y `PUT` sobre `/api/v1/tarifas/vigente`. La consulta reemplaza la lectura anterior. Mientras espera, la señal `tarifa()` vale `undefined`. Si falla, vale `null` y la página ofrece reintentar. Un [validador de estructura](../src/app/features/tarifas/validators/tarifa.validator.ts) comprueba los campos numéricos finitos y cada recargo antes de aceptar la respuesta.

Al editar, el formulario trabaja sobre un borrador y el servicio conserva la [versión de partida](../src/app/features/tarifas/models/tarifa.model.ts). El envío requiere que el identificador `idTarifa` coincida con esa versión. Mientras el `PUT` está pendiente se bloquean el reenvío, la cancelación y la recarga. Una respuesta válida sustituye la versión, activa la confirmación y permite anunciar el cambio a otras pestañas.

| Resultado del guardado | Acción disponible |
| --- | --- |
| HTTP 400 o 422 | Corregir el borrador y volver a enviar. |
| HTTP 403 | Cancelar la edición y recuperar la versión consultada. |
| HTTP 409 o aviso de una versión superior durante la edición | Revisar el borrador bloqueado y recargar la tarifa para descartarlo. |
| Otro fallo o respuesta incompleta | Conservar la edición para volver a intentarlo. |

## Valores y rangos

La [conversión del formulario](../src/app/features/tarifas/components/formulario-tarifa/utils/formulario-tarifa.utils.ts) transforma el IVA y las tasas de recargo entre fracciones de la API y puntos porcentuales. Una tasa de `0.025` se edita como `2,5` %. Los topes editables se expresan en pesos enteros. Los precios admiten centavos.

Cada recargo excluye el límite inferior e incluye el superior. Un tramo de `40000` a `100000` se presenta desde el peso 40.001. El formulario deduce el último tope del valor declarado máximo y exige que los anteriores crezcan sin alcanzarlo. Al agregar un rango divide el último en dos y conserva la tasa. Si queda un solo peso, explica cómo liberar espacio.

La [directiva numérica](../src/app/features/tarifas/components/formulario-tarifa/directives/numero/numero.directive.ts) conserva el texto incompleto mientras se escribe. La [validación de campo](../src/app/features/tarifas/components/formulario-tarifa/directives/validacion-campo/validacion-campo.directive.ts) coloca el aviso debajo de la entrada y lo retira al corregirla.

Consulta también la [integración con el Shell](integracion-shell.md) y el [alcance de la verificación](verificacion.md).
