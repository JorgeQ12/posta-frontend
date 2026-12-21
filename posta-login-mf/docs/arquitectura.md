# Arquitectura de Login

Login reúne la validación de las credenciales y la presentación del resultado en una sola página. El Shell decide cuándo abrirla, realiza el intercambio con Seguridad y navega al destino de ingreso.

## Responsabilidades

| Entrada | Responsabilidad |
|---|---|
| [Arranque independiente](../src/bootstrap.ts) | Inicia Angular con la configuración visual de Login. Permite revisar la pantalla en el puerto 4201. |
| [Montaje federado](../src/app/core/integracion-shell/montar.ts) | Crea una aplicación por visita e inyecta los dos [tokens](../src/app/core/integracion-shell/tokens). |
| [Raíz](../src/app/app.component.ts) | Muestra la página al recibir la primera ruta. En el arranque independiente la muestra de inmediato. |
| [Página de acceso](../src/app/features/acceso/pages/acceso-page/acceso-page.component.ts) | Interpreta la ruta, controla el envío y traduce el resultado a un mensaje. |
| [Formulario](../src/app/features/acceso/components/formulario-ingreso/formulario-ingreso.component.ts) | Valida los dos campos, permite ver la contraseña y emite las credenciales. |

## Del formulario al resultado

El usuario debe contener al menos un carácter distinto de un espacio. La contraseña es obligatoria y conserva sus espacios. Al intentar enviar datos incompletos se muestran los errores de campo. Con datos válidos, la página bloquea nuevos envíos mientras espera la respuesta y descarta el resultado si fue destruida.

La presencia de `expirada` en la URL muestra el mensaje de sesión vencida. El aviso se limpia al reintentar o al recibir una nueva ruta sin ese parámetro. Para cambiar el tratamiento de una respuesta, consulta [integración con el Shell](integracion-shell.md) y los [casos especificados](verificacion.md).
