# Cambios de tarifa

[ServicioCambiosTarifa](../src/models/eventos/cambios-tarifa.model.ts) transporta los cambios de una tarifa entre pestañas del mismo origen. El Shell abre el canal y lo retira al finalizar la visita.

Admisión y Tarifas pueden suscribirse. `suscribir` devuelve una función para retirar la escucha. La entrada se recibe como `unknown` y cada dominio comprueba su estructura y su versión. Una actualización recibida antes de completar la lectura inicial espera una respuesta autorizada de la API.

Solo Tarifas recibe la operación opcional `publicar`. La usa después de validar la respuesta de un guardado. Una edición pendiente conserva sus datos si aparece un conflicto. Sin canal, las operaciones de la API siguen disponibles.
