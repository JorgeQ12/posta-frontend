# Ciclo de vida de una visita

1. El Shell resuelve `MODULO_EXPUESTO` y exige la función `montar`. Cada llamada recibe un contenedor exclusivo, el contexto inicial y los servicios concedidos.
2. El MF prepara una aplicación y un inyector propios. Espera la activación antes de iniciar consultas o pedir efectos globales.
3. El Shell espera la promesa, comprueba el resultado con [esMontaje](../src/validators/montaje.validator.ts) y llama a `actualizar` con el contexto más reciente, incluso si la URL coincide con la inicial.
4. La actualización devuelve `undefined` de forma síncrona. Solo entonces se habilitan los servicios de la visita. Las siguientes actualizaciones conservan la aplicación y su estado.
5. Al salir, el Shell retira el nodo y aborta la visita. El MF libera suscripciones, temporizadores y vistas. El desmontaje admite repetición y puede devolver una promesa.

[Montaje](../src/models/ciclo-de-vida/modulo-microfrontend.model.ts) admite `puedeSalir()`. Admisión usa esta consulta síncrona para impedir que una navegación interrumpa el registro de una venta. Si la sesión pierde vigencia, prevalece la salida.

El validador comprueba que los miembros sean funciones. El Shell comprueba por separado el resultado de la invocación. Una instancia que termina de montar después de perder su visita se desmonta sin reemplazar la actual.
