# posta-login-mf

## 📝 Descripción

Login presenta el formulario de ingreso, valida los campos y muestra el resultado que devuelve el Shell. La ruta pública también informa cuando ha vencido la sesión.

[Arquitectura](docs/arquitectura.md) · [Integración con el Shell](docs/integracion-shell.md) · [Verificación](docs/verificacion.md) · [Portal completo](../README.md)

## 🏗️ Arquitectura del sistema

La [raíz](src/app/app.component.ts) espera la ruta inicial y la [página de acceso](src/app/features/acceso/pages/acceso-page/acceso-page.component.ts) coordina los mensajes y el estado del envío. El contrato expone la capacidad de ingreso.

```mermaid
graph TD
    S[Shell] --> M[Montaje de Login]
    M --> P[Página de acceso]
    P --> F[Formulario de ingreso]
    F -->|Credenciales| P
    P -->|acceso.ingresar| A[Sesión del Shell]
    A --> B[API de Seguridad]
```

La [configuración de federación](federation.config.mjs) publica [el montaje](src/app/core/integracion-shell/montar.ts) como `./montar`. El Shell carga el manifiesto `/mf-login/remoteEntry.json` y entrega las capacidades de la visita. El [contrato](../posta-mf-contrato/README.md) define la interfaz pública de la integración.

### 📁 Estructura de directorios

<details>
<summary>Fuentes, especificaciones, recursos y configuración</summary>

```text
posta-login-mf/
├── docs/
│   ├── arquitectura.md
│   ├── integracion-shell.md
│   └── verificacion.md
├── public/
│   └── recursos/
│       ├── archivo-latin-wght-normal.woff2
│       ├── despacho.svg
│       ├── fontsource-variable-archivo-LICENCIA.txt
│       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│       ├── instrument-sans-latin-wght-normal.woff2
│       ├── logo-posta.svg
│       └── posta.svg
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   └── integracion-shell/
│   │   │       ├── tokens/
│   │   │       │   ├── acceso.token.ts
│   │   │       │   └── contexto-shell.token.ts
│   │   │       ├── montar.spec.ts
│   │   │       └── montar.ts
│   │   ├── features/
│   │   │   └── acceso/
│   │   │       ├── components/
│   │   │       │   └── formulario-ingreso/
│   │   │       │       ├── formulario-ingreso.component.css
│   │   │       │       ├── formulario-ingreso.component.html
│   │   │       │       ├── formulario-ingreso.component.spec.ts
│   │   │       │       └── formulario-ingreso.component.ts
│   │   │       └── pages/
│   │   │           └── acceso-page/
│   │   │               ├── acceso-page.component.css
│   │   │               ├── acceso-page.component.html
│   │   │               ├── acceso-page.component.spec.ts
│   │   │               └── acceso-page.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.spec.ts
│   │   ├── app.component.ts
│   │   └── app.config.ts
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
- Las conexiones a la base de datos pertenecen al backend. La aplicación Angular se comunica mediante el servicio de ingreso del Shell.

## 🚀 Inicio rápido y despliegue local

Desde la raíz de [posta-frontend](../README.md), prepara las dependencias cuando falten. El [script](../compilar.mjs) instala y compila el contrato antes de instalar cada aplicación.

```bash
node compilar.mjs instalar
npm --prefix posta-login-mf start
```

La [entrada independiente](https://localhost:4201) usa [bootstrap.ts](src/bootstrap.ts). Para el recorrido completo, sigue el [inicio del portal](../README.md#inicio-local) y entra en [/ingreso](https://localhost:4200/ingreso).

## 🔐 Configuración, secretos y conexiones

[angular.json](angular.json) configura el desarrollo por HTTPS en el puerto 4201 con `npm --prefix posta-login-mf start`. En el puerto 4201 el formulario permanece en modo lectura. El [proxy del Shell](../posta-shell/proxy.conf.mjs) sirve el remoto y dirige la sesión a Seguridad en 62347.

Las claves `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura` para PostgreSQL 17 se configuran en el [backend](https://github.com/JorgeQ12/posta-backend). Mantén las contraseñas, las cookies y las cadenas de conexión fuera del código y los recursos del navegador. Consulta la [configuración del portal](../README.md#configuracion).

## 📡 Servicios consumidos

Login entrega las credenciales a `acceso.ingresar`. La única petición asociada al formulario la realiza [SesionService del Shell](../posta-shell/src/app/core/autenticacion/services/sesion.service.ts). Login carece de endpoints HTTP propios. La última columna enlaza el ejemplo de cada operación con su solicitud, cURL y respuesta en la [guía de API](../README.md#api).

| Operación | Método y ruta | Servicio | Acceso | Entrada | Respuesta | Ejemplo |
|---|---|---|---|---|---|---|
| [Iniciar sesión](../posta-shell/src/app/core/autenticacion/config/endpoints-sesion.config.ts) | `POST` `/api/v1/sesion` | Seguridad · `SesionEndpoints` | Público | Usuario y clave | `200 · Sesion` | [Detalle](../README.md#http-ingresar) |

## 🧪 Pruebas

Los [casos de Login](docs/verificacion.md) se ubican junto al código que describen. Compila las especificaciones desde la raíz del frontend una vez preparado el contrato.

```bash
npm --prefix posta-login-mf run build:specs
```

El [script](package.json) usa el compilador Angular con [tsconfig.spec.json](tsconfig.spec.json) y `--noEmit`. Para ejecutar las pruebas unitarias con Vitest y jsdom y medir la cobertura, usa `npm --prefix posta-login-mf run test:cobertura`. El resultado queda en `posta-login-mf/coverage/posta-login-mf/index.html`. Consulta los [casos y el alcance de la medición](docs/verificacion.md).

## 📦 Despliegue y CI/CD

```bash
npm --prefix posta-mf-contrato run build
npm --prefix posta-login-mf run build
```

La salida individual queda en `posta-login-mf/dist/posta-login-mf/browser`. Para preparar la entrega conjunta, `node compilar.mjs` genera el Shell y copia los cuatro remotos bajo `posta-shell/dist/posta-shell/browser/mf-<dominio>`. [Vercel](../vercel.json) utiliza el [artefacto del portal](../README.md#despliegue).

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

- Si los campos aparecen en modo lectura, abre `/ingreso` en el puerto 4200. Si la página informa un rechazo de origen, revisa el origen HTTPS configurado en Seguridad.
- Si Angular no encuentra `posta-mf-contrato`, compila el paquete desde la raíz con `npm --prefix posta-mf-contrato run build` y verifica la referencia local en el manifiesto.

## 📞 Contacto y soporte

Usa el [repositorio del frontend](https://github.com/JorgeQ12/posta-frontend) e indica el proyecto, la ruta y los pasos para reproducir el problema. Omite datos personales y credenciales. Para fallos de servicio, consulta el [repositorio del backend](https://github.com/JorgeQ12/posta-backend).
