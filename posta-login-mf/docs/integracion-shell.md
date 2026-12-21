# Integración de Login con el Shell

El [catálogo](../../posta-shell/src/app/core/microfrontends/catalogo/config/catalogo-mf.config.ts) asocia `/ingreso` con `/mf/login/remoteEntry.json`. La [entrada federada](../federation.config.mjs) expone `./montar` con la clave del [contrato](../../posta-mf-contrato/src/index.ts).

1. El [montaje](../src/app/core/integracion-shell/montar.ts) comprueba la señal de cancelación y la presencia de `acceso.ingresar` antes de crear la aplicación.
2. La raíz espera el primer `actualizar(contexto)`. Los cambios posteriores entregan otra ruta a la misma instancia.
3. Al enviar el formulario, el [servicio del Shell](../../posta-shell/src/app/core/autenticacion/services/sesion.service.ts) realiza el ingreso. La sesión y la navegación permanecen en el Shell.
4. Al abortar o desmontar se destruye la aplicación y se retira su nodo. El desmontaje admite repetición.

## Respuestas de ingreso

| [ResultadoIngreso](../../posta-mf-contrato/src/enums/acceso/resultado-ingreso.enum.ts) | Efecto |
|---|---|
| `Aceptado` | El Shell reemplaza la ruta actual por `/nuevo-envio`. |
| `Credenciales` y `Origen` | La página explica el rechazo correspondiente a 401 o 403. |
| `Incompleta` | La respuesta carece de una cuenta vigente. La página pide reintentar. |
| `Error` | Se indica que el ingreso falló. El mismo mensaje cubre una promesa rechazada. |
| `Notificado` | El aviso de conexión o servicio lo presenta el Shell una sola vez. |
| `Cancelado` | El intento termina sin mensaje adicional. |

En el [arranque independiente](../src/bootstrap.ts), Login muestra los campos en modo lectura y dirige al usuario al portal. El proyecto carece de cliente HTTP y proxy de sesión propios.
