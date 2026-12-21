# Verificación de Login

Con el contrato compilado y las dependencias instaladas, ejecuta desde esta carpeta de proyecto los comandos de compilación.

```bash
npm run build
npm run build:specs
```

El primer comando genera el remoto. El segundo compila los casos y plantillas con [tsconfig.spec.json](../tsconfig.spec.json) y termina sin emitir archivos ni iniciar Vitest.

| Especificación | Casos |
|---|---|
| [Montaje](../src/app/core/integracion-shell/montar.spec.ts) | Capacidad de ingreso obligatoria, cancelación anticipada y desmontaje repetido que conserva nodos ajenos. |
| [Raíz](../src/app/app.component.spec.ts) | Espera de la primera ruta, cambio de URL y modo independiente. |
| [Acceso](../src/app/features/acceso/pages/acceso-page/acceso-page.component.spec.ts) | Mensaje por resultado, bloqueo del doble envío y aviso global. |
| [Formulario](../src/app/features/acceso/components/formulario-ingreso/formulario-ingreso.component.spec.ts) | Validación, espacios de la contraseña, envío pendiente y visibilidad del campo. |

El intercambio de la cookie, las redirecciones y el acceso real al portal requieren una verificación de ejecución independiente. Consulta la [integración](integracion-shell.md) para identificar al responsable de cada paso.

## Cobertura unitaria

Desde `posta-login-mf`, ejecuta `npm run test:cobertura`. El informe se guarda en `coverage/posta-login-mf/index.html` y el resumen en `coverage/posta-login-mf/coverage-summary.json`. La [configuración de Angular](../angular.json) incluye las entradas de producción y excluye los specs y sus auxiliares.

Los casos incluyen inicio independiente, recuperación del formulario y reintento de ingreso. El [spec de arranque](../src/main.spec.ts) simula la inicialización de la federación y el fallo de Angular para comprobar que se ofrece un reintento.
