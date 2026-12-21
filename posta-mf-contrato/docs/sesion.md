# Sesión y borrador

La identidad pertenece al Shell. [ContextoShell](../src/models/ciclo-de-vida/contexto-shell.model.ts) lleva el identificador del MF y las rutas de la visita. [EstadoVisita](../src/models/sesion/sesion-shell.model.ts) da a Admisión acceso a su borrador en memoria.

- `leer()` devuelve un valor desconocido. Admisión comprueba su estructura antes de restaurar los campos.
- `guardar(valor)` conserva una copia mientras la cuenta siga activa. El desmontaje síncrono permite entregar el último borrador.
- `guardar(null)` descarta la copia. Una recarga o un cambio de cuenta impiden recuperar el borrador anterior.

La propiedad `fin` es una señal de cancelación. Antes de aplicar un resultado tardío, el MF comprueba que su instancia siga activa. Un error HTTP de otra visita no debe cerrar una sesión posterior.
