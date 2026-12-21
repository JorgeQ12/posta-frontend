# posta-admision-mf

## 📝 Descripción

Admisión permite cotizar un paquete, completar los datos de las personas y registrar una venta. Conserva el borrador de la sesión entre visitas y delega la apertura de documentos al Shell.

[Arquitectura](docs/arquitectura.md) · [Integración con el Shell](docs/integracion-shell.md) · [Verificación](docs/verificacion.md) · [Portal completo](../README.md)

## 🏗️ Arquitectura del sistema

La [página](src/app/features/nuevo-envio/pages/nuevo-envio-page/nuevo-envio-page.component.ts) coordina los pasos y el bloqueo de salida durante el registro. Los [servicios](src/app/features/nuevo-envio/services/) mantienen la captura y consultan la cotización autorizada.

```mermaid
graph TD
    S[Shell] --> P[Nuevo envío]
    P --> C[Cotización]
    C --> T[API de Tarifas]
    P --> D[Personas y paquete]
    D --> A[API de Admisión]
    P -->|Solicitud de confirmación| S
    P -->|Venta registrada| V[Visor del Shell]
```

La [configuración de federación](federation.config.mjs) publica [el montaje](src/app/core/integracion-shell/montar.ts) como `./montar`. El Shell carga el manifiesto `/mf-admision/remoteEntry.json` y entrega las capacidades de la visita. El [contrato](../posta-mf-contrato/README.md) define la interfaz pública de la integración.

### 📁 Estructura de directorios

<details>
<summary>Fuentes, especificaciones, recursos y configuración</summary>

```text
posta-admision-mf/
├── docs/
│   ├── arquitectura.md
│   ├── integracion-shell.md
│   └── verificacion.md
├── public/
│   └── recursos/
│       ├── archivo-latin-wght-normal.woff2
│       ├── fontsource-variable-archivo-LICENCIA.txt
│       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│       ├── instrument-sans-latin-wght-normal.woff2
│       ├── paquete.svg
│       ├── posta.svg
│       ├── reparto.svg
│       └── sin-ciudades.svg
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── integracion-shell/
│   │   │   │   ├── tokens/
│   │   │   │   │   ├── contexto-shell.token.ts
│   │   │   │   │   └── servicios-shell.token.ts
│   │   │   │   ├── montar.spec.ts
│   │   │   │   └── montar.ts
│   │   │   └── interceptors/
│   │   │       ├── tokens/
│   │   │       │   └── segundo-plano.token.ts
│   │   │       ├── admision.interceptor.spec.ts
│   │   │       └── admision.interceptor.ts
│   │   ├── features/
│   │   │   └── nuevo-envio/
│   │   │       ├── components/
│   │   │       │   ├── datos-paquete/
│   │   │       │   │   ├── datos-paquete.component.css
│   │   │       │   │   ├── datos-paquete.component.html
│   │   │       │   │   ├── datos-paquete.component.spec.ts
│   │   │       │   │   └── datos-paquete.component.ts
│   │   │       │   ├── datos-persona/
│   │   │       │   │   ├── enums/
│   │   │       │   │   │   └── estado-cliente.enum.ts
│   │   │       │   │   ├── datos-persona.component.css
│   │   │       │   │   ├── datos-persona.component.html
│   │   │       │   │   ├── datos-persona.component.spec.ts
│   │   │       │   │   └── datos-persona.component.ts
│   │   │       │   ├── desglose-cobro/
│   │   │       │   │   ├── desglose-cobro.component.css
│   │   │       │   │   ├── desglose-cobro.component.html
│   │   │       │   │   ├── desglose-cobro.component.spec.ts
│   │   │       │   │   └── desglose-cobro.component.ts
│   │   │       │   ├── revision-envio/
│   │   │       │   │   ├── revision-envio.component.css
│   │   │       │   │   ├── revision-envio.component.html
│   │   │       │   │   ├── revision-envio.component.spec.ts
│   │   │       │   │   └── revision-envio.component.ts
│   │   │       │   ├── selector-opciones/
│   │   │       │   │   ├── models/
│   │   │       │   │   │   └── opcion.model.ts
│   │   │       │   │   ├── selector-opciones.component.css
│   │   │       │   │   ├── selector-opciones.component.html
│   │   │       │   │   ├── selector-opciones.component.spec.ts
│   │   │       │   │   └── selector-opciones.component.ts
│   │   │       │   └── venta-confirmada/
│   │   │       │       ├── directives/
│   │   │       │       │   ├── dialogo-contenido.directive.spec.ts
│   │   │       │       │   └── dialogo-contenido.directive.ts
│   │   │       │       ├── venta-confirmada.component.css
│   │   │       │       ├── venta-confirmada.component.html
│   │   │       │       ├── venta-confirmada.component.spec.ts
│   │   │       │       └── venta-confirmada.component.ts
│   │   │       ├── config/
│   │   │       │   └── endpoints-admision.config.ts
│   │   │       ├── constants/
│   │   │       │   └── nuevo-envio.constants.ts
│   │   │       ├── models/
│   │   │       │   ├── admision-api.model.ts
│   │   │       │   └── nuevo-envio.model.ts
│   │   │       ├── pages/
│   │   │       │   └── nuevo-envio-page/
│   │   │       │       ├── nuevo-envio-page.component.css
│   │   │       │       ├── nuevo-envio-page.component.html
│   │   │       │       ├── nuevo-envio-page.component.spec.ts
│   │   │       │       └── nuevo-envio-page.component.ts
│   │   │       ├── pipes/
│   │   │       │   ├── nombre-completo.pipe.spec.ts
│   │   │       │   └── nombre-completo.pipe.ts
│   │   │       ├── services/
│   │   │       │   ├── admision.service.spec.ts
│   │   │       │   ├── admision.service.ts
│   │   │       │   ├── borrador-envio.service.spec.ts
│   │   │       │   ├── borrador-envio.service.ts
│   │   │       │   ├── cotizacion.service.spec.ts
│   │   │       │   └── cotizacion.service.ts
│   │   │       ├── testing/
│   │   │       │   └── admision.fixture.ts
│   │   │       ├── utils/
│   │   │       │   ├── cotizacion.utils.spec.ts
│   │   │       │   └── cotizacion.utils.ts
│   │   │       └── validators/
│   │   │           ├── admision-api.validator.spec.ts
│   │   │           ├── admision-api.validator.ts
│   │   │           ├── borrador.validator.spec.ts
│   │   │           ├── borrador.validator.ts
│   │   │           ├── paquete.validator.spec.ts
│   │   │           ├── paquete.validator.ts
│   │   │           ├── persona.validator.spec.ts
│   │   │           └── persona.validator.ts
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   └── estado-vacio/
│   │   │   │       ├── estado-vacio.component.css
│   │   │   │       ├── estado-vacio.component.html
│   │   │   │       ├── estado-vacio.component.spec.ts
│   │   │   │       └── estado-vacio.component.ts
│   │   │   ├── config/
│   │   │   │   └── iconos.config.ts
│   │   │   ├── constants/
│   │   │   │   └── formato.constants.ts
│   │   │   └── directives/
│   │   │       ├── numero/
│   │   │       │   ├── enums/
│   │   │       │   │   └── tipo-numero.enum.ts
│   │   │       │   ├── numero.directive.spec.ts
│   │   │       │   └── numero.directive.ts
│   │   │       └── validacion-campo/
│   │   │           ├── components/
│   │   │           │   └── error-campo/
│   │   │           │       ├── error-campo.component.css
│   │   │           │       ├── error-campo.component.html
│   │   │           │       ├── error-campo.component.spec.ts
│   │   │           │       └── error-campo.component.ts
│   │   │           ├── enums/
│   │   │           │   └── error-campo.enum.ts
│   │   │           ├── validacion-campo.directive.spec.ts
│   │   │           └── validacion-campo.directive.ts
│   │   ├── app.component.css
│   │   ├── app.component.html
│   │   ├── app.component.spec.ts
│   │   ├── app.component.ts
│   │   └── app.config.ts
│   ├── environments/
│   │   └── environment.ts
│   ├── styles/
│   │   ├── base.css
│   │   └── tokens.css
│   ├── bootstrap.ts
│   ├── index.html
│   ├── main.spec.ts
│   ├── main.ts
│   └── styles.css
├── .editorconfig
├── .gitignore
├── .prettierrc
├── angular.json
├── federation.config.mjs
├── package-lock.json
├── package.json
├── proxy.conf.mjs
├── README.md
├── tsconfig.app.json
├── tsconfig.federation.json
├── tsconfig.json
└── tsconfig.spec.json
```

</details>

## ⚙️ Requisitos previos y bases de datos

- Node.js 24.19.0 y npm 12.2.2 corresponden al entorno de desarrollo de Posta. Angular 22 se instala con las dependencias locales.
- La compilación requiere el [contrato local](../posta-mf-contrato/) y las dependencias del proyecto. Para operar con datos consulta la [preparación de las API de .NET 10 y PostgreSQL 17](../README.md#inicio-local).
- Las conexiones a la base de datos pertenecen al backend. La aplicación Angular se comunica mediante HTTP a través del mismo origen.

## 🚀 Inicio rápido y despliegue local

Desde la raíz de [posta-frontend](../README.md), prepara las dependencias cuando falten. El [script](../compilar.mjs) instala y compila el contrato antes de instalar cada aplicación.

```bash
node compilar.mjs instalar
npm --prefix posta-admision-mf start
```

La [entrada independiente](https://localhost:4202) usa [bootstrap.ts](src/bootstrap.ts). Para el recorrido completo, sigue el [inicio del portal](../README.md#inicio-local) y entra en [/nuevo-envio](https://localhost:4200/nuevo-envio).

## 🔐 Configuración, secretos y conexiones

[angular.json](angular.json) configura el desarrollo por HTTPS en el puerto 4202 con `npm --prefix posta-admision-mf start`. El [proxy local](proxy.conf.mjs) envía la tarifa y la cotización a 62369 y el resto de las consultas y el registro a 62192. La confirmación de la venta, el borrador entre visitas y la impresión requieren el Shell.

Las claves `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura` para PostgreSQL 17 se configuran en el [backend](https://github.com/JorgeQ12/posta-backend). Mantén las contraseñas, las cookies y las cadenas de conexión fuera del código y los recursos del navegador. Consulta la [configuración del portal](../README.md#configuracion).

## 📡 Servicios consumidos

La API de Tarifas calcula la cotización. Admisión resuelve ciudades, clientes y registro del envío. La última columna enlaza el ejemplo de cada operación con su solicitud, cURL y respuesta en la [guía de API](../README.md#api).

| Operación | Método y ruta | Servicio | Acceso | Entrada | Respuesta | Ejemplo |
|---|---|---|---|---|---|---|
| [Listar ciudades](src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | `GET` `/api/v1/ciudades` | Admisión · `CiudadEndpoints` | envios.leer | Sin cuerpo | `200 · Ciudad[]` | [Detalle](../README.md#http-ciudades) |
| [Consultar cliente](src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | `GET` `/api/v1/clientes` | Admisión · `ClienteEndpoints` | envios.registrar | Tipo y número de documento | `200 · PersonaRegistrada` o `404` | [Detalle](../README.md#http-clientes) |
| [Consultar la tarifa](src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | `GET` `/api/v1/tarifas/vigente` | Tarifas · `TarifaEndpoints` | tarifas.leer | Sin cuerpo | `200 · Tarifa` | [Detalle](../README.md#http-tarifa-vigente) |
| [Cotizar el paquete](src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | `POST` `/api/v1/envios/cotizacion` | Tarifas · `EnvioEndpoints` | tarifas.leer | Paquete | `200 · Cotizacion` | [Detalle](../README.md#http-cotizacion) |
| [Confirmar la venta](src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | `POST` `/api/v1/envios` | Admisión · `EnvioEndpoints` | envios.registrar | Personas, paquete y total | `201 · Envio` | [Detalle](../README.md#http-registrar-envio) |

## 🧪 Pruebas

Los [casos de Admisión](docs/verificacion.md) se ubican junto al código que describen. Compila las especificaciones desde la raíz del frontend una vez preparado el contrato.

```bash
npm --prefix posta-admision-mf run build:specs
```

El [script](package.json) usa el compilador Angular con [tsconfig.spec.json](tsconfig.spec.json) y `--noEmit`. Para ejecutar las pruebas unitarias con Vitest y jsdom y medir la cobertura, usa `npm --prefix posta-admision-mf run test:cobertura`. El resultado queda en `posta-admision-mf/coverage/posta-admision-mf/index.html`. Consulta los [casos y el alcance de la medición](docs/verificacion.md).

## 📦 Despliegue y CI/CD

```bash
npm --prefix posta-mf-contrato run build
npm --prefix posta-admision-mf run build
```

La salida individual queda en `posta-admision-mf/dist/posta-admision-mf/browser`. Para preparar la entrega conjunta, `node compilar.mjs` genera el Shell y copia los cuatro remotos bajo `posta-shell/dist/posta-shell/browser/mf-<dominio>`. [Vercel](../vercel.json) utiliza el [artefacto del portal](../README.md#despliegue).

## 🛠️ Dependencias y librerías

Dependencias directas de [package.json](package.json) con las versiones resueltas en [package-lock.json](package-lock.json) y el [paquete local](../posta-mf-contrato/package.json).

| Dependencia | Versión | Ámbito | Uso |
|---|---|---|---|
| `@angular/common` | `22.3.4` | Aplicación | HTTP, pipes y formatos regionales |
| `@angular/compiler` | `22.3.4` | Aplicación | Plantillas Angular |
| `@angular/core` | `22.3.4` | Aplicación | Componentes, señales e inyección |
| `@angular/forms` | `22.3.4` | Aplicación | Formularios reactivos |
| `@angular/platform-browser` | `22.3.4` | Aplicación | Arranque y montaje Angular |
| `@lucide/angular` | `1.94.0` | Aplicación | Iconos de Posta |
| `posta-mf-contrato` | `1.0.0` | Aplicación | Contrato local de federación |
| `rxjs` | `7.8.2` | Aplicación | Flujos HTTP y cancelación |
| `tslib` | `2.9.1` | Aplicación | Funciones auxiliares de TypeScript |
| `@angular-architects/native-federation` | `22.3.2` | Desarrollo | Manifiestos y carga de módulos remotos |
| `@angular/build` | `22.3.2` | Desarrollo | Empaquetado de la aplicación |
| `@angular/cli` | `22.3.2` | Desarrollo | Comandos locales de Angular |
| `@angular/compiler-cli` | `22.3.4` | Desarrollo | Compilación Angular y tipado de plantillas |
| `@vitest/coverage-v8` | `5.1.2` | Desarrollo | Cobertura configurada |
| `es-module-shims` | `2.8.4` | Desarrollo | Mapas de importaciones del navegador |
| `jsdom` | `31.3.0` | Desarrollo | DOM de pruebas |
| `prettier` | `3.10.3` | Desarrollo | Formato del código |
| `typescript` | `6.0.3` | Desarrollo | Compilador y declaraciones |
| `vitest` | `5.1.2` | Desarrollo | Ejecución de pruebas configurada |

## ⚠️ Solución de problemas

- Si la venta no se confirma en la vista independiente, abre Nuevo envío en el Shell. Si cambia la cotización, revisa los importes que devuelve la API antes de confirmar.
- Si Angular no encuentra `posta-mf-contrato`, compila el paquete desde la raíz con `npm --prefix posta-mf-contrato run build` y verifica la referencia local en el manifiesto.

## 📞 Contacto y soporte

Usa el [repositorio del frontend](https://github.com/JorgeQ12/posta-frontend) e indica el proyecto, la ruta y los pasos para reproducir el problema. Omite datos personales y credenciales. Para fallos de servicio, consulta el [repositorio del backend](https://github.com/JorgeQ12/posta-backend).
