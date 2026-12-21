# Verificación de Tarifas

Los [scripts del proyecto](../package.json) permiten compilar la aplicación y las especificaciones por separado. Desde `posta-tarifas-mf`, con las dependencias y el [contrato local](../../posta-mf-contrato/docs/publicacion.md) disponibles, se usan estos comandos.

| Comando | Alcance |
| --- | --- |
| `npm run build` | Compila la aplicación Angular y genera el remoto de Native Federation. |
| `npm run build:specs` | Compila con Angular las fuentes incluidas en [tsconfig.spec.json](../tsconfig.spec.json) sin emitir archivos. |

La compilación comprueba tipos y plantillas. La ejecución de las aserciones, la navegación en el portal y las pruebas contra la API quedan fuera de esa comprobación.

## Especificaciones por responsabilidad

| Archivos | Casos descritos |
| --- | --- |
| [Raíz](../src/app/app.component.spec.ts) y [montaje](../src/app/core/integracion-shell/montar.spec.ts) | Inicio local, espera de activación, continuidad al actualizar, revocación y limpieza de la visita. |
| [Interceptor](../src/app/core/interceptors/tarifas.interceptor.spec.ts) | Avisos locales y globales, liberación de carga, cancelación y recursos externos a la API. |
| [Servicio](../src/app/features/tarifas/services/tarifas.service.spec.ts) y [respuesta](../src/app/features/tarifas/validators/tarifa.validator.spec.ts) | Lecturas concurrentes, avisos previos a la autorización, consistencia de versiones, errores HTTP y publicación del guardado. |
| [Página](../src/app/features/tarifas/pages/tarifas-page/tarifas-page.component.spec.ts) y [estado vacío](../src/app/features/tarifas/components/estado-vacio/estado-vacio.component.spec.ts) | Reintento, cancelación tras perder permisos, confirmación del cambio y recarga tras un conflicto. |
| [Formulario](../src/app/features/tarifas/components/formulario-tarifa/formulario-tarifa.component.spec.ts) | Borrador incompleto, bloqueo, división de rangos y eliminación de un tope. |
| [Conversión](../src/app/features/tarifas/components/formulario-tarifa/utils/formulario-tarifa.utils.spec.ts) y [validadores](../src/app/features/tarifas/components/formulario-tarifa/validators/formulario-tarifa.validator.spec.ts) | Fracciones y porcentajes, límites contiguos, máximo declarado y tramo final. |
| [Mensaje de campo](../src/app/features/tarifas/components/formulario-tarifa/directives/validacion-campo/components/error-campo/error-campo.component.spec.ts) | Sustitución del error anterior y presentación del mensaje como texto. |
| [Entrada numérica](../src/app/features/tarifas/components/formulario-tarifa/directives/numero/numero.directive.spec.ts) y [avisos de campo](../src/app/features/tarifas/components/formulario-tarifa/directives/validacion-campo/validacion-campo.directive.spec.ts) | Formato colombiano, pegado, posición del cursor, prioridad y retirada del mensaje de error. |

Los archivos `*.spec.ts` se ubican junto al código que describen. La [tarifa de ejemplo](../src/app/features/tarifas/testing/tarifa.fixture.ts) se comparte entre escenarios y queda fuera de la [compilación de la aplicación](../tsconfig.app.json). Los casos HTTP usan el controlador de prueba de Angular.

Véanse también la [arquitectura](arquitectura.md) y el [ciclo del montaje](integracion-shell.md).

## Cobertura unitaria

Desde `posta-tarifas-mf`, ejecuta `npm run test:cobertura`. El informe se guarda en `coverage/posta-tarifas-mf/index.html` y el resumen en `coverage/posta-tarifas-mf/coverage-summary.json`. La [configuración de Angular](../angular.json) incluye las entradas de producción y excluye los specs y sus auxiliares.

Los casos incluyen inicio independiente, selección de dígitos, topes, cruces de tramos y prioridad de los avisos. El [spec de arranque](../src/main.spec.ts) simula la inicialización de la federación y el fallo de Angular para comprobar que se ofrece un reintento.
