# Compilación y pruebas

Ejecuta los comandos desde `posta-mf-contrato` después de instalar las dependencias.

| Comando | Alcance |
|---|---|
| `npm run build` | Compila el código de producción y las declaraciones. Excluye los specs. |
| `npm run build:specs` | Compila los casos de tipos con `noEmit`. No ejecuta los archivos de Node. |
| `npm test` | Compila el paquete y los casos de tipos, y ejecuta los specs de Node. |
| `npm run test:cobertura` | Añade cobertura V8 del JavaScript compilado con umbrales del 100 % para líneas, ramas y funciones. |

## Convenciones

- Los archivos `*.spec.ts` importan la raíz del paquete. Cubren firmas válidas y errores previstos, por ejemplo una actualización asíncrona o una guía numérica. Cada `@ts-expect-error` explica qué restricción protege.
- Los archivos `*.spec.mjs` usan `node:test` y `node:assert/strict`. Cubren los exports públicos, la clave federada, la inmutabilidad y los valores literales de los enums, así como el validador de montaje.
- Un validador que estrecha tipos tiene ambos specs. La ejecución verifica las entradas y el compilador comprueba qué tipo queda disponible después de la validación.

La cobertura mide el JavaScript que se ejecuta. Los modelos se comprueban por tipado. La navegación, los diálogos, la impresión y las llamadas de red requieren verificar a los consumidores por separado.
