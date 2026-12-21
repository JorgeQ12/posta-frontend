# Ingreso

[ServicioAcceso](../src/models/acceso/acceso-shell.model.ts) se concede a Login. El formulario recorta únicamente el usuario y conserva la contraseña literal. El Shell gestiona el transporte, la cookie, la identidad y la navegación.

| ResultadoIngreso | Acción del formulario |
|---|---|
| `Aceptado` | Dejar que el Shell complete la navegación. |
| `Cancelado` | Ignorar el intento descartado. |
| `Notificado` | Evitar repetir el aviso global. |
| `Credenciales`, `Origen`, `Incompleta` o `Error` | Mostrar el mensaje correspondiente en la página. |

El montaje federado exige `acceso.ingresar`. El arranque independiente mantiene el formulario en modo de lectura. Las credenciales solo se usan durante el intento y quedan fuera del contexto y del borrador.
