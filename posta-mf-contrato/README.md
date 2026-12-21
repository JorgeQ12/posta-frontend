# posta-mf-contrato

## 📝 Descripción

El paquete privado `posta-mf-contrato` define cómo el Shell de Posta activa Login, Admisión, Ventas y Tarifas. Cada aplicación importa los tipos, enums, validadores y constantes desde la [entrada pública](src/index.ts).

[Arquitectura](docs/arquitectura.md) · [Integración](docs/integracion.md) · [Casos de uso](docs/casos-de-uso.md) · [Pruebas](docs/pruebas.md) · [Distribución](docs/publicacion.md)

## 🏗️ Arquitectura del sistema

### 🔷 Ciclo de una instancia

```mermaid
sequenceDiagram
    participant S as Shell
    participant R as Remoto
    participant M as Montaje
    S->>R: Cargar ./montar
    S->>R: montar(raiz, contexto, servicios)
    R-->>S: Promise de Montaje
    S->>S: Validar el resultado con esMontaje
    S->>M: actualizar(contexto vigente)
    M-->>S: undefined síncrono
    S->>S: Habilitar las capacidades de la visita
    opt Cambio de URL en el mismo MF
        S->>M: actualizar(nuevo contexto)
    end
    S->>S: Revocar las capacidades y abortar la visita
    S->>M: desmontar()
```

### 📁 Estructura de directorios

```text
posta-mf-contrato/
├── docs/
│   ├── acceso.md
│   ├── arquitectura.md
│   ├── carga.md
│   ├── casos-de-uso.md
│   ├── ciclo-de-vida.md
│   ├── documentos.md
│   ├── eventos.md
│   ├── integracion.md
│   ├── modales.md
│   ├── navegacion.md
│   ├── pruebas.md
│   ├── publicacion.md
│   └── sesion.md
├── src/
│   ├── constants/
│   │   ├── contrato.constants.spec.mjs
│   │   └── contrato.constants.ts
│   ├── enums/
│   │   ├── acceso/
│   │   │   ├── resultado-ingreso.enum.spec.mjs
│   │   │   └── resultado-ingreso.enum.ts
│   │   ├── documentos/
│   │   │   ├── tipo-documento-venta.enum.spec.mjs
│   │   │   └── tipo-documento-venta.enum.ts
│   │   ├── modales/
│   │   │   ├── resultado-modal.enum.spec.mjs
│   │   │   ├── resultado-modal.enum.ts
│   │   │   ├── tipo-modal.enum.spec.mjs
│   │   │   └── tipo-modal.enum.ts
│   │   └── navegacion/
│   │       ├── destino-portal.enum.spec.mjs
│   │       └── destino-portal.enum.ts
│   ├── models/
│   │   ├── acceso/
│   │   │   ├── acceso-shell.model.spec.ts
│   │   │   └── acceso-shell.model.ts
│   │   ├── carga/
│   │   │   ├── carga-shell.model.spec.ts
│   │   │   └── carga-shell.model.ts
│   │   ├── ciclo-de-vida/
│   │   │   ├── contexto-shell.model.spec.ts
│   │   │   ├── contexto-shell.model.ts
│   │   │   ├── modulo-microfrontend.model.spec.ts
│   │   │   └── modulo-microfrontend.model.ts
│   │   ├── documentos/
│   │   │   ├── documentos-shell.model.spec.ts
│   │   │   └── documentos-shell.model.ts
│   │   ├── eventos/
│   │   │   ├── cambios-tarifa.model.spec.ts
│   │   │   └── cambios-tarifa.model.ts
│   │   ├── modales/
│   │   │   ├── modales-shell.model.spec.ts
│   │   │   └── modales-shell.model.ts
│   │   ├── navegacion/
│   │   │   ├── navegacion-shell.model.spec.ts
│   │   │   └── navegacion-shell.model.ts
│   │   ├── servicios/
│   │   │   ├── servicios-shell.model.spec.ts
│   │   │   └── servicios-shell.model.ts
│   │   └── sesion/
│   │       ├── sesion-shell.model.spec.ts
│   │       └── sesion-shell.model.ts
│   ├── validators/
│   │   ├── montaje.validator.spec.mjs
│   │   ├── montaje.validator.spec.ts
│   │   └── montaje.validator.ts
│   ├── index.spec.mjs
│   ├── index.spec.ts
│   └── index.ts
├── .gitignore
├── .prettierrc
├── package-lock.json
├── package.json
├── README.md
├── tsconfig.json
└── tsconfig.test.json
```

## ⚙️ Requisitos previos y bases de datos

Usa Node.js y npm. El frontend se desarrolla con Node.js 24.19.0. El paquete compila con TypeScript 6.0.3 y usa tipos del DOM para el contenedor, los clics y la cancelación. Puede compilarse sin Angular, base de datos ni servidores.

## 🚀 Inicio rápido y desarrollo local

Desde un directorio de trabajo, descarga el [repositorio de Posta](https://github.com/JorgeQ12/posta-frontend) y entra en la carpeta del contrato.

```bash
git clone https://github.com/JorgeQ12/posta-frontend.git
cd posta-frontend/posta-mf-contrato
npm ci
npm run build
```

Los consumidores declaran `file:../posta-mf-contrato`. El ejemplo de [integración](docs/integracion.md) muestra cómo usar el nombre público y la clave federada.

## 🔐 Configuración y secretos

[tsconfig.json](tsconfig.json) genera JavaScript ESM, declaraciones y mapas de declaraciones en `dist`. [tsconfig.test.json](tsconfig.test.json) compila los specs de tipos sin emitir archivos. El contrato no requiere variables de entorno ni almacena credenciales.

## 📡 API pública

El paquete no abre puertos ni envía solicitudes HTTP. El Shell entrega las [capacidades de cada visita](src/models/servicios/servicios-shell.model.ts) al montar el remoto.

| Área | Operaciones y datos | Guía |
|---|---|---|
| Ciclo de vida | `MODULO_EXPUESTO`, `ContextoShell`, `ModuloMicrofrontend`, `Montaje`, `esMontaje` | [Activación y salida](docs/ciclo-de-vida.md) |
| Acceso | `Credenciales`, `ServicioAcceso`, `ResultadoIngreso` | [Ingreso](docs/acceso.md) |
| Carga | `ServicioCarga` | [Inicio y liberación](docs/carga.md) |
| Navegación | `DestinoPortal`, `ServicioNavegacion` | [Enlaces](docs/navegacion.md) |
| Modales | `TipoModal`, `SolicitudModal`, `SolicitudModalConfirmacion`, `ServicioModales`, `ResultadoModal` | [Confirmaciones y avisos](docs/modales.md) |
| Documentos | `TipoDocumentoVenta`, `PersonaDocumento`, `EnvioDocumento`, `DocumentoVenta`, `ServicioDocumentos` | [Guía y factura](docs/documentos.md) |
| Eventos | `ServicioCambiosTarifa` | [Cambios de tarifa](docs/eventos.md) |
| Sesión | `EstadoVisita`, `ServiciosShell.fin`, `ServiciosShell.informarErrorHttp` | [Borrador y vigencia](docs/sesion.md) |

## 🧪 Pruebas

Para compilar solo las especificaciones de tipos después del build, usa `npm run build:specs`. Los [specs de Node](docs/pruebas.md) se ejecutan con `npm test` o `npm run test:cobertura`.

## 📦 Distribución y compilación conjunta

El paquete se [distribuye localmente](docs/publicacion.md). Desde la raíz del frontend, `node compilar.mjs` genera primero el contrato y después las cinco aplicaciones con sus dependencias instaladas.

## 🛠️ Dependencias y librerías

| Paquete | Versión | Uso |
|---|---|---|
| `typescript` | `6.0.3` | Única dependencia de desarrollo. Compila el paquete y comprueba los tipos. |

Los specs ejecutables usan `node:test` y `node:assert/strict` de Node.js. El manifiesto no declara dependencias de ejecución.

## ⚠️ Solución de problemas

| Síntoma | Revisión |
|---|---|
| El consumidor no encuentra el contrato | Revisa la dependencia local, instala y compila el contrato antes de compilar el consumidor. |
| Node rechaza una ruta interna | Importa desde `posta-mf-contrato` y revisa los exports de [src/index.ts](src/index.ts). |
| Una directiva `@ts-expect-error` queda sin uso | Comprueba si el cambio de tipos permitió una operación que antes se rechazaba. |

## 📞 Contacto y soporte

Informa los problemas en el [repositorio del frontend](https://github.com/JorgeQ12/posta-frontend). Incluye la versión del contrato, el consumidor y el diagnóstico del compilador. Omite datos personales y credenciales.
