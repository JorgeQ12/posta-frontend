# posta-tarifas-mf

## 📝 Descripción

Tarifas consulta y edita la tarifa vigente. La página mantiene la edición cuando detecta una versión posterior y permite revisar el conflicto antes de continuar.

[Arquitectura](docs/arquitectura.md) · [Integración con el Shell](docs/integracion-shell.md) · [Verificación](docs/verificacion.md) · [Portal completo](../README.md)

## 🏗️ Arquitectura del sistema

El [servicio](src/app/features/tarifas/services/tarifas.service.ts) comprueba las respuestas de la API. Las reglas del [formulario](src/app/features/tarifas/components/formulario-tarifa/) gestionan la captura y los mensajes de campo.

```mermaid
graph TD
    S[Shell] --> P[Página de Tarifas]
    P --> F[Formulario]
    F --> T[Servicio de tarifas]
    T --> A[API de Tarifas]
    T -->|Cambio validado| C[Canal del Shell]
    C --> D[Admisión y Tarifas]
```

La [configuración de federación](federation.config.mjs) publica [el montaje](src/app/core/integracion-shell/montar.ts) como `./montar`. El Shell carga el manifiesto `/mf-tarifas/remoteEntry.json` y entrega las capacidades de la visita. El [contrato](../posta-mf-contrato/README.md) define la interfaz pública de la integración.

### 📁 Estructura de directorios

<details>
<summary>Fuentes, especificaciones, recursos y configuración</summary>

```text
posta-tarifas-mf/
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
│       ├── posta.svg
│       └── reparto.svg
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
│   │   │       ├── tarifas.interceptor.spec.ts
│   │   │       └── tarifas.interceptor.ts
│   │   ├── features/
│   │   │   └── tarifas/
│   │   │       ├── components/
│   │   │       │   ├── estado-vacio/
│   │   │       │   │   ├── estado-vacio.component.css
│   │   │       │   │   ├── estado-vacio.component.html
│   │   │       │   │   ├── estado-vacio.component.spec.ts
│   │   │       │   │   └── estado-vacio.component.ts
│   │   │       │   └── formulario-tarifa/
│   │   │       │       ├── directives/
│   │   │       │       │   ├── numero/
│   │   │       │       │   │   ├── enums/
│   │   │       │       │   │   │   └── tipo-numero.enum.ts
│   │   │       │       │   │   ├── numero.directive.spec.ts
│   │   │       │       │   │   └── numero.directive.ts
│   │   │       │       │   └── validacion-campo/
│   │   │       │       │       ├── components/
│   │   │       │       │       │   └── error-campo/
│   │   │       │       │       │       ├── error-campo.component.css
│   │   │       │       │       │       ├── error-campo.component.html
│   │   │       │       │       │       ├── error-campo.component.spec.ts
│   │   │       │       │       │       └── error-campo.component.ts
│   │   │       │       │       ├── validacion-campo.directive.spec.ts
│   │   │       │       │       └── validacion-campo.directive.ts
│   │   │       │       ├── utils/
│   │   │       │       │   ├── formulario-tarifa.utils.spec.ts
│   │   │       │       │   └── formulario-tarifa.utils.ts
│   │   │       │       ├── validators/
│   │   │       │       │   ├── formulario-tarifa.validator.spec.ts
│   │   │       │       │   └── formulario-tarifa.validator.ts
│   │   │       │       ├── formulario-tarifa.component.css
│   │   │       │       ├── formulario-tarifa.component.html
│   │   │       │       ├── formulario-tarifa.component.spec.ts
│   │   │       │       └── formulario-tarifa.component.ts
│   │   │       ├── config/
│   │   │       │   └── endpoints-tarifas.config.ts
│   │   │       ├── enums/
│   │   │       │   └── tarifa.enum.ts
│   │   │       ├── models/
│   │   │       │   └── tarifa.model.ts
│   │   │       ├── pages/
│   │   │       │   └── tarifas-page/
│   │   │       │       ├── tarifas-page.component.css
│   │   │       │       ├── tarifas-page.component.html
│   │   │       │       ├── tarifas-page.component.spec.ts
│   │   │       │       └── tarifas-page.component.ts
│   │   │       ├── services/
│   │   │       │   ├── tarifas.service.spec.ts
│   │   │       │   └── tarifas.service.ts
│   │   │       ├── testing/
│   │   │       │   └── tarifa.fixture.ts
│   │   │       └── validators/
│   │   │           ├── tarifa.validator.spec.ts
│   │   │           └── tarifa.validator.ts
│   │   ├── shared/
│   │   │   ├── config/
│   │   │   │   └── iconos.config.ts
│   │   │   └── constants/
│   │   │       └── formato.constants.ts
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
npm --prefix posta-tarifas-mf start
```

La [entrada independiente](https://localhost:4204) usa [bootstrap.ts](src/bootstrap.ts). Para el recorrido completo, sigue el [inicio del portal](../README.md#inicio-local) y entra en [/tarifas](https://localhost:4200/tarifas).

## 🔐 Configuración, secretos y conexiones

[angular.json](angular.json) configura el desarrollo por HTTPS en el puerto 4204 con `npm --prefix posta-tarifas-mf start`. El [proxy local](proxy.conf.mjs) dirige la tarifa vigente a 62369. El canal entre pestañas se habilita cuando el Shell proporciona `cambiosTarifa` y el navegador admite la mensajería.

Las claves `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura` para PostgreSQL 17 se configuran en el [backend](https://github.com/JorgeQ12/posta-backend). Mantén las contraseñas, las cookies y las cadenas de conexión fuera del código y los recursos del navegador. Consulta la [configuración del portal](../README.md#configuracion).

## 📡 Servicios consumidos

Cada actualización envía la versión conocida de la tarifa. La API autoriza la operación y entrega el valor guardado. La última columna enlaza el ejemplo de cada operación con su solicitud, cURL y respuesta en la [guía de API](../README.md#api).

| Operación | Método y ruta | Servicio | Acceso | Entrada | Respuesta | Ejemplo |
|---|---|---|---|---|---|---|
| [Consultar la tarifa](src/app/features/tarifas/config/endpoints-tarifas.config.ts) | `GET` `/api/v1/tarifas/vigente` | Tarifas · `TarifaEndpoints` | tarifas.leer | Sin cuerpo | `200 · Tarifa` | [Detalle](../README.md#http-tarifa-vigente) |
| [Actualizar tarifa](src/app/features/tarifas/config/endpoints-tarifas.config.ts) | `PUT` `/api/v1/tarifas/vigente` | Tarifas · `TarifaEndpoints` | tarifas.editar | Tarifa con su versión | `200 · Tarifa` | [Detalle](../README.md#http-actualizar-tarifa) |

## 🧪 Pruebas

Los [casos de Tarifas](docs/verificacion.md) se ubican junto al código que describen. Compila las especificaciones desde la raíz del frontend una vez preparado el contrato.

```bash
npm --prefix posta-tarifas-mf run build:specs
```

El [script](package.json) usa el compilador Angular con [tsconfig.spec.json](tsconfig.spec.json) y `--noEmit`. Para ejecutar las pruebas unitarias con Vitest y jsdom y medir la cobertura, usa `npm --prefix posta-tarifas-mf run test:cobertura`. El resultado queda en `posta-tarifas-mf/coverage/posta-tarifas-mf/index.html`. Consulta los [casos y el alcance de la medición](docs/verificacion.md).

## 📦 Despliegue y CI/CD

```bash
npm --prefix posta-mf-contrato run build
npm --prefix posta-tarifas-mf run build
```

La salida individual queda en `posta-tarifas-mf/dist/posta-tarifas-mf/browser`. Para preparar la entrega conjunta, `node compilar.mjs` genera el Shell y copia los cuatro remotos bajo `posta-shell/dist/posta-shell/browser/mf-<dominio>`. [Vercel](../vercel.json) utiliza el [artefacto del portal](../README.md#despliegue).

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

- Si aparece un conflicto de versión, revisa el valor vigente y la edición pendiente. Ante un 403 al guardar, comprueba el permiso de edición y el origen autorizado por la API.
- Si Angular no encuentra `posta-mf-contrato`, compila el paquete desde la raíz con `npm --prefix posta-mf-contrato run build` y verifica la referencia local en el manifiesto.

## 📞 Contacto y soporte

Usa el [repositorio del frontend](https://github.com/JorgeQ12/posta-frontend) e indica el proyecto, la ruta y los pasos para reproducir el problema. Omite datos personales y credenciales. Para fallos de servicio, consulta el [repositorio del backend](https://github.com/JorgeQ12/posta-backend).
