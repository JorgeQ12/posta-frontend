# posta-shell

## 📝 Descripción

El Shell es la entrada del portal. Recupera la sesión, carga Login o el MF indicado por la ruta y mantiene la navegación, el indicador de carga, las confirmaciones y los documentos de venta.

[Arquitectura](docs/arquitectura.md) · [Integración con los MF](docs/integracion-mf.md) · [Verificación](docs/verificacion.md) · [Portal completo](../README.md)

## 🏗️ Arquitectura del sistema

El [catálogo](src/app/core/microfrontends/catalogo/config/catalogo-mf.config.ts) asigna cada ruta a un manifiesto. El [orquestador](src/app/core/microfrontends/ciclo-de-vida/services/orquestador-mf.service.ts) coordina la visita. El [visor](docs/documentos.md) vive en el layout protegido.

```mermaid
graph TD
    N[Navegador] --> R[Router del Shell]
    R --> O[Orquestador por contenedor]
    O --> L[Login]
    O --> D[Admisión, Ventas y Tarifas]
    L --> S[Sesión del Shell]
    S --> A[API de Seguridad]
    D --> C[Servicios por visita]
    C --> V[Visor y diálogos]
```

[Native Federation](federation.config.mjs) inicializa la carga de remotos. El [router](src/app/app.routes.ts) mantiene el ingreso público y protege las páginas de negocio. El [contrato](../posta-mf-contrato/README.md) define la interfaz pública de la integración.

### 📁 Estructura de directorios

<details>
<summary>Fuentes, especificaciones, recursos y configuración</summary>

```text
posta-shell/
├── .vscode/
│   ├── extensions.json
│   ├── launch.json
│   └── tasks.json
├── docs/
│   ├── arquitectura.md
│   ├── documentos.md
│   ├── integracion-mf.md
│   └── verificacion.md
├── public/
│   └── recursos/
│       ├── archivo-latin-wght-normal.woff2
│       ├── despacho.svg
│       ├── fontsource-variable-archivo-LICENCIA.txt
│       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│       ├── instrument-sans-latin-wght-normal.woff2
│       ├── logo-posta.svg
│       ├── paquete.svg
│       ├── posta.svg
│       ├── reparto.svg
│       ├── sin-ciudades.svg
│       ├── sin-coincidencias.svg
│       └── sin-ventas.svg
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── autenticacion/
│   │   │   │   ├── config/
│   │   │   │   │   └── endpoints-sesion.config.ts
│   │   │   │   ├── guards/
│   │   │   │   │   ├── sesion.guard.spec.ts
│   │   │   │   │   └── sesion.guard.ts
│   │   │   │   ├── models/
│   │   │   │   │   └── sesion.model.ts
│   │   │   │   ├── services/
│   │   │   │   │   ├── sesion.service.spec.ts
│   │   │   │   │   └── sesion.service.ts
│   │   │   │   ├── testing/
│   │   │   │   │   └── sesion.fixture.ts
│   │   │   │   └── validators/
│   │   │   │       ├── sesion.validator.spec.ts
│   │   │   │       └── sesion.validator.ts
│   │   │   ├── carga/
│   │   │   │   └── services/
│   │   │   │       ├── carga.service.spec.ts
│   │   │   │       └── carga.service.ts
│   │   │   ├── config/
│   │   │   │   └── rutas.config.ts
│   │   │   ├── documentos/
│   │   │   │   ├── models/
│   │   │   │   │   └── documento-abierto.model.ts
│   │   │   │   ├── services/
│   │   │   │   │   ├── documentos.service.spec.ts
│   │   │   │   │   └── documentos.service.ts
│   │   │   │   └── testing/
│   │   │   │       └── documento.fixture.ts
│   │   │   ├── interceptors/
│   │   │   │   ├── respuesta.interceptor.spec.ts
│   │   │   │   └── respuesta.interceptor.ts
│   │   │   ├── microfrontends/
│   │   │   │   ├── catalogo/
│   │   │   │   │   ├── config/
│   │   │   │   │   │   └── catalogo-mf.config.ts
│   │   │   │   │   └── guards/
│   │   │   │   │       ├── salida-mf.guard.spec.ts
│   │   │   │   │       └── salida-mf.guard.ts
│   │   │   │   ├── ciclo-de-vida/
│   │   │   │   │   ├── enums/
│   │   │   │   │   │   └── estado-mf.enum.ts
│   │   │   │   │   ├── models/
│   │   │   │   │   │   └── visita-mf.model.ts
│   │   │   │   │   ├── services/
│   │   │   │   │   │   ├── orquestador-mf.service.spec.ts
│   │   │   │   │   │   ├── orquestador-mf.service.ts
│   │   │   │   │   │   ├── servicios-mf.service.spec.ts
│   │   │   │   │   │   └── servicios-mf.service.ts
│   │   │   │   │   └── utils/
│   │   │   │   │       ├── cambios-tarifa.util.spec.ts
│   │   │   │   │       └── cambios-tarifa.util.ts
│   │   │   │   ├── federacion/
│   │   │   │   │   ├── services/
│   │   │   │   │   │   ├── cargador-remoto.service.spec.ts
│   │   │   │   │   │   └── cargador-remoto.service.ts
│   │   │   │   │   ├── tokens/
│   │   │   │   │   │   └── federacion.token.ts
│   │   │   │   │   └── validators/
│   │   │   │   │       ├── modulo-mf.validator.spec.ts
│   │   │   │   │       └── modulo-mf.validator.ts
│   │   │   │   └── models/
│   │   │   │       └── definicion-mf.model.ts
│   │   │   └── modales/
│   │   │       ├── models/
│   │   │       │   └── modal-pendiente.model.ts
│   │   │       ├── services/
│   │   │       │   ├── modal.service.spec.ts
│   │   │       │   └── modal.service.ts
│   │   │       └── utils/
│   │   │           ├── aviso-http.util.spec.ts
│   │   │           └── aviso-http.util.ts
│   │   ├── features/
│   │   │   ├── acceso/
│   │   │   │   └── pages/
│   │   │   │       └── acceso-page/
│   │   │   │           ├── acceso-page.component.html
│   │   │   │           ├── acceso-page.component.spec.ts
│   │   │   │           └── acceso-page.component.ts
│   │   │   └── microfrontend/
│   │   │       └── pages/
│   │   │           └── microfrontend-page/
│   │   │               ├── microfrontend-page.component.html
│   │   │               ├── microfrontend-page.component.spec.ts
│   │   │               └── microfrontend-page.component.ts
│   │   ├── layout/
│   │   │   ├── components/
│   │   │   │   ├── barra-navegacion/
│   │   │   │   │   ├── barra-navegacion.component.css
│   │   │   │   │   ├── barra-navegacion.component.html
│   │   │   │   │   ├── barra-navegacion.component.spec.ts
│   │   │   │   │   └── barra-navegacion.component.ts
│   │   │   │   └── contenedor-mf/
│   │   │   │       ├── testing/
│   │   │   │       │   └── contenedor-mf.fixture.ts
│   │   │   │       ├── contenedor-mf.component.css
│   │   │   │       ├── contenedor-mf.component.html
│   │   │   │       ├── contenedor-mf.component.spec.ts
│   │   │   │       └── contenedor-mf.component.ts
│   │   │   └── shell-layout/
│   │   │       ├── shell-layout.component.css
│   │   │       ├── shell-layout.component.html
│   │   │       ├── shell-layout.component.spec.ts
│   │   │       └── shell-layout.component.ts
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── documentos/
│   │   │   │   │   ├── components/
│   │   │   │   │   │   ├── factura/
│   │   │   │   │   │   │   ├── utils/
│   │   │   │   │   │   │   │   ├── codigo-qr.util.spec.ts
│   │   │   │   │   │   │   │   └── codigo-qr.util.ts
│   │   │   │   │   │   │   ├── factura.component.css
│   │   │   │   │   │   │   ├── factura.component.html
│   │   │   │   │   │   │   ├── factura.component.spec.ts
│   │   │   │   │   │   │   └── factura.component.ts
│   │   │   │   │   │   ├── formato-documento/
│   │   │   │   │   │   │   ├── formato-documento.component.css
│   │   │   │   │   │   │   ├── formato-documento.component.html
│   │   │   │   │   │   │   ├── formato-documento.component.spec.ts
│   │   │   │   │   │   │   └── formato-documento.component.ts
│   │   │   │   │   │   ├── guia/
│   │   │   │   │   │   │   ├── utils/
│   │   │   │   │   │   │   │   ├── codigo-barras.util.spec.ts
│   │   │   │   │   │   │   │   └── codigo-barras.util.ts
│   │   │   │   │   │   │   ├── guia.component.css
│   │   │   │   │   │   │   ├── guia.component.html
│   │   │   │   │   │   │   ├── guia.component.spec.ts
│   │   │   │   │   │   │   └── guia.component.ts
│   │   │   │   │   │   └── vista-documento/
│   │   │   │   │   │       ├── vista-documento.component.css
│   │   │   │   │   │       ├── vista-documento.component.html
│   │   │   │   │   │       ├── vista-documento.component.spec.ts
│   │   │   │   │   │       └── vista-documento.component.ts
│   │   │   │   │   ├── constants/
│   │   │   │   │   │   └── formato.constants.ts
│   │   │   │   │   └── pipes/
│   │   │   │   │       ├── nombre-completo.pipe.spec.ts
│   │   │   │   │       └── nombre-completo.pipe.ts
│   │   │   │   ├── estado-vacio/
│   │   │   │   │   ├── estado-vacio.component.css
│   │   │   │   │   ├── estado-vacio.component.html
│   │   │   │   │   ├── estado-vacio.component.spec.ts
│   │   │   │   │   └── estado-vacio.component.ts
│   │   │   │   └── modal/
│   │   │   │       ├── modal.component.css
│   │   │   │       ├── modal.component.html
│   │   │   │       ├── modal.component.spec.ts
│   │   │   │       └── modal.component.ts
│   │   │   ├── config/
│   │   │   │   └── iconos.config.ts
│   │   │   └── testing/
│   │   │       └── dialogo.fixture.ts
│   │   ├── app.component.html
│   │   ├── app.component.spec.ts
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   ├── app.routes.spec.ts
│   │   └── app.routes.ts
│   ├── environments/
│   │   └── environment.ts
│   ├── styles/
│   │   ├── base.css
│   │   ├── carga.css
│   │   ├── impresion.css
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
npm --prefix posta-shell start
```

Abre [el Shell](https://localhost:4200) después de iniciar los [cuatro remotos en terminales independientes](../README.md#inicio-local). La ruta raíz dirige a Nuevo envío y el guard comprueba la sesión.

## 🔐 Configuración, secretos y conexiones

[angular.json](angular.json) configura el desarrollo por HTTPS en el puerto 4200 con `npm --prefix posta-shell start`. El [proxy local](proxy.conf.mjs) conecta Seguridad en 62347, Tarifas en 62369 y Admisión en 62192. Las entradas de Login, Admisión, Ventas y Tarifas se sirven bajo `/mf-<dominio>/` desde 4201, 4202, 4203 y 4204, respectivamente.

Las claves `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura` para PostgreSQL 17 se configuran en el [backend](https://github.com/JorgeQ12/posta-backend). Mantén las contraseñas, las cookies y las cadenas de conexión fuera del código y los recursos del navegador. Consulta la [configuración del portal](../README.md#configuracion).

## 📡 Servicios consumidos

El cliente HTTP del Shell consume Seguridad. Las peticiones de negocio que atraviesan el proxy pertenecen a los respectivos MF. Consulta el [inventario del portal](../README.md#api) para seguir las once operaciones. La última columna enlaza el ejemplo de cada operación con su solicitud, cURL y respuesta en la [guía de API](../README.md#api).

| Operación | Método y ruta | Servicio | Acceso | Entrada | Respuesta | Ejemplo |
|---|---|---|---|---|---|---|
| [Iniciar sesión](src/app/core/autenticacion/config/endpoints-sesion.config.ts) | `POST` `/api/v1/sesion` | Seguridad · `SesionEndpoints` | Público | Usuario y clave | `200 · Sesion` | [Detalle](../README.md#http-ingresar) |
| [Recuperar sesión](src/app/core/autenticacion/config/endpoints-sesion.config.ts) | `GET` `/api/v1/sesion` | Seguridad · `SesionEndpoints` | Sesión válida | Sin cuerpo | `200 · Sesion` | [Detalle](../README.md#http-recuperar-sesion) |
| [Cerrar sesión](src/app/core/autenticacion/config/endpoints-sesion.config.ts) | `DELETE` `/api/v1/sesion` | Seguridad · `SesionEndpoints` | Sesión válida | Sin cuerpo | `204 · Sin cuerpo` | [Detalle](../README.md#http-cerrar-sesion) |

## 🧪 Pruebas

Los [casos de Shell](docs/verificacion.md) se ubican junto al código que describen. Compila las especificaciones desde la raíz del frontend una vez preparado el contrato.

```bash
npm --prefix posta-shell run build:specs
```

El [script](package.json) usa el compilador Angular con [tsconfig.spec.json](tsconfig.spec.json) y `--noEmit`. Para ejecutar las pruebas unitarias con Vitest y jsdom y medir la cobertura, usa `npm --prefix posta-shell run test:cobertura`. El resultado queda en `posta-shell/coverage/posta-shell/index.html`. Consulta los [casos y el alcance de la medición](docs/verificacion.md).

## 📦 Despliegue y CI/CD

```bash
npm --prefix posta-mf-contrato run build
npm --prefix posta-shell run build
```

La salida individual queda en `posta-shell/dist/posta-shell/browser`. Para preparar la entrega conjunta, `node compilar.mjs` genera el Shell y copia los cuatro remotos bajo `posta-shell/dist/posta-shell/browser/mf-<dominio>`. [Vercel](../vercel.json) utiliza el [artefacto del portal](../README.md#despliegue).

## 🛠️ Dependencias y librerías

Dependencias directas de [package.json](package.json) con las versiones resueltas en [package-lock.json](package-lock.json) y el [paquete local](../posta-mf-contrato/package.json).

| Dependencia | Versión | Ámbito | Uso |
|---|---|---|---|
| `@angular/common` | `22.3.4` | Aplicación | HTTP, pipes y formatos regionales |
| `@angular/compiler` | `22.3.4` | Aplicación | Plantillas Angular |
| `@angular/core` | `22.3.4` | Aplicación | Componentes, señales e inyección |
| `@angular/platform-browser` | `22.3.4` | Aplicación | Arranque y montaje Angular |
| `@angular/router` | `22.3.4` | Aplicación | Rutas, navegación y guards del Shell |
| `@lucide/angular` | `1.94.0` | Aplicación | Iconos de Posta |
| `posta-mf-contrato` | `1.0.0` | Aplicación | Contrato local de federación |
| `qrcode-generator` | `2.0.4` | Aplicación | QR de factura |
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

- Si falla un módulo, verifica que el remoto correspondiente esté iniciado en el puerto que indica el proxy y que su manifiesto coincida con el catálogo. El botón de reintento solicita de nuevo la entrada.
- Si Angular no encuentra `posta-mf-contrato`, compila el paquete desde la raíz con `npm --prefix posta-mf-contrato run build` y verifica la referencia local en el manifiesto.

## 📞 Contacto y soporte

Usa el [repositorio del frontend](https://github.com/JorgeQ12/posta-frontend) e indica el proyecto, la ruta y los pasos para reproducir el problema. Omite datos personales y credenciales. Para fallos de servicio, consulta el [repositorio del backend](https://github.com/JorgeQ12/posta-backend).
