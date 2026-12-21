# Verificación del Shell

Con el contrato compilado y las dependencias instaladas, ejecuta desde `posta-shell` los comandos de compilación.

```bash
npm run build
npm run build:specs
```

El primero genera la aplicación. El segundo usa [tsconfig.spec.json](../tsconfig.spec.json) para compilar las especificaciones y sus plantillas sin generar archivos ni ejecutar Vitest. [tsconfig.app.json](../tsconfig.app.json) excluye los specs y los auxiliares de prueba de producción.

| Área | Casos y archivos de referencia |
|---|---|
| [Rutas](../src/app/app.routes.spec.ts) y [sesión](../src/app/core/autenticacion/services/sesion.service.spec.ts) | Recuperación, rechazos HTTP, cancelación del ingreso, reintento del cierre y protección de rutas. |
| [Carga](../src/app/core/carga/services/carga.service.spec.ts) e [interceptor](../src/app/core/interceptors/respuesta.interceptor.spec.ts) | Operaciones simultáneas, navegación y liberación al cancelar o fallar. |
| [Federación](../src/app/core/microfrontends/federacion/services/cargador-remoto.service.spec.ts) y [orquestación](../src/app/core/microfrontends/ciclo-de-vida/services/orquestador-mf.service.spec.ts) | Descarga compartida, reintento, activación, cambio de ruta, retirada y respuestas tardías. |
| [Servicios por visita](../src/app/core/microfrontends/ciclo-de-vida/services/servicios-mf.service.spec.ts) | Aislamiento del borrador, permisos, navegación y errores fuera de la sesión original. |
| [Páginas](../src/app/features/) y [layout](../src/app/layout/) | Selección del remoto, bloqueo de salida, cuenta, aviso de error y recuperación. |
| [Modales](../src/app/core/modales/services/modal.service.spec.ts) y [raíz](../src/app/app.component.spec.ts) | Orden, cancelación, avisos repetidos y coordinación con el indicador global. |
| [Documentos](../src/app/core/documentos/services/documentos.service.spec.ts) y [visor](../src/app/shared/components/documentos/components/vista-documento/vista-documento.component.spec.ts) | Apertura única, cambio de hoja, formato de la venta, códigos y delegación de la impresión. |

Los casos usan datos sintéticos y sustitutos locales. Para comprobar el papel impreso, el diálogo nativo, las cookies y el intercambio real con los remotos hace falta una validación de ejecución.

## Cobertura unitaria

Desde `posta-shell`, ejecuta `npm run test:cobertura`. El informe se guarda en `coverage/posta-shell/index.html` y el resumen en `coverage/posta-shell/coverage-summary.json`. La [configuración de Angular](../angular.json) incluye las entradas de producción y excluye los specs y sus auxiliares.

Los casos incluyen orden de federación, carga y recuperación al fallar el arranque del portal. El [spec de arranque](../src/main.spec.ts) simula la inicialización de la federación y el fallo de Angular para comprobar que se ofrece un reintento.
