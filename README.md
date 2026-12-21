# posta-frontend

<img src="posta-shell/public/recursos/logo-posta.svg" width="158" height="40" alt="Posta">

## 📝 Descripción

Posta permite cotizar un envío antes de pedir datos personales, registrar la venta e imprimir la guía y la factura. El historial conserva los valores originales para la reimpresión.

[Inicio rápido](#inicio-local) · [Flujos](#flujos) · [Arquitectura](#arquitectura) · [Configuración](#configuracion) · [API](#api) · [Compilación](#despliegue) · [Soporte](#soporte)

[Cliente web](https://github.com/JorgeQ12/posta-frontend) · [Servicios y datos](https://github.com/JorgeQ12/posta-backend)

<a id="arquitectura"></a>

## 🏗️ Arquitectura del sistema

Las cinco aplicaciones Angular 22 se compilan por separado y consumen el mismo [contrato TypeScript](posta-mf-contrato/src/index.ts). Cada una tiene su manifiesto, configuración de Angular CLI, lockfile y arranque de desarrollo. El [Shell](posta-shell/src/app/app.routes.ts) administra la navegación, la sesión y las capacidades que delega a cada instancia.

### Componentes y flujo

```mermaid
flowchart TD
    N[Navegador] --> S[posta-shell]
    S --> O[Orquestador en el Shell]
    O -->|/ingreso| L[posta-login-mf]
    O -->|/nuevo-envio| A[posta-admision-mf]
    O -->|/ventas| V[posta-ventas-mf]
    O -->|/tarifas| T[posta-tarifas-mf]
    C[posta-mf-contrato] -.-> S & L & A & V & T
    L -->|Ingreso delegado| S
    A & V -->|Guía y factura| S
    S -->|Sesión| P[Proxy HTTPS de Posta]
    A & V & T -->|/api/v1| P
    P --> SEG[Seguridad]
    P --> ADM[Admisión]
    P --> TAR[Tarifas]
```

| Proyecto | Entrada | Ruta del Shell | Desarrollo por HTTPS |
|---|---|---|---|
| [Contrato](posta-mf-contrato/README.md) | [Tipos y validadores](posta-mf-contrato/src/index.ts) | Paquete privado | Sin servidor |
| [Shell](posta-shell/README.md) | [Orquestador](posta-shell/src/app/core/microfrontends/ciclo-de-vida/services/orquestador-mf.service.ts) | `/` redirige a `/nuevo-envio` | [4200](https://localhost:4200) |
| [Login](posta-login-mf/README.md) | [Montaje](posta-login-mf/src/app/core/integracion-shell/montar.ts) | `/ingreso` | [4201](https://localhost:4201) |
| [Admisión](posta-admision-mf/README.md) | [Montaje](posta-admision-mf/src/app/core/integracion-shell/montar.ts) | `/nuevo-envio` | [4202](https://localhost:4202) |
| [Ventas](posta-ventas-mf/README.md) | [Montaje](posta-ventas-mf/src/app/core/integracion-shell/montar.ts) | `/ventas` | [4203](https://localhost:4203) |
| [Tarifas](posta-tarifas-mf/README.md) | [Montaje](posta-tarifas-mf/src/app/core/integracion-shell/montar.ts) | `/tarifas` | [4204](https://localhost:4204) |

El [catálogo](posta-shell/src/app/core/microfrontends/catalogo/config/catalogo-mf.config.ts) fija las direcciones de los manifiestos de Native Federation. El [cargador](posta-shell/src/app/core/microfrontends/federacion/services/cargador-remoto.service.ts) importa `./montar` bajo demanda. Cada remoto crea una aplicación con su propio inyector y espera la primera llamada a `actualizar` para abrir la página. Al salir, el Shell cancela la visita y libera su nodo.

El [guard](posta-shell/src/app/core/autenticacion/guards/sesion.guard.ts) protege los tres dominios de negocio. Admisión guarda el borrador en memoria para la misma sesión y puede impedir la salida mientras se registra la venta. Al recargar o cambiar de cuenta se pierde el borrador. Los servicios de Tarifas y Admisión se comunican mediante la API y avisos de cambio entre pestañas. Las API autorizan las operaciones y calculan el cobro definitivo.

### Montaje y estado de la visita

El router y la [barra de navegación](posta-shell/src/app/layout/components/barra-navegacion/barra-navegacion.component.ts) usan las rutas y los títulos del mismo catálogo. El router entrega la definición al contenedor como dato de ruta. El cargador reutiliza una descarga por identificador y URL del manifiesto. Cada visita arranca su propia raíz Angular. El [orquestador](posta-shell/src/app/core/microfrontends/ciclo-de-vida/services/orquestador-mf.service.ts) exige una promesa de montaje y valida la primera actualización síncrona con la última URL recibida. Una respuesta tardía se desmonta sin sustituir la vista activa.

Las [capacidades del contrato](posta-mf-contrato/src/models/servicios/servicios-shell.model.ts) son opcionales. El [Shell](posta-shell/src/app/core/microfrontends/ciclo-de-vida/services/servicios-mf.service.ts) las concede por visita y las revoca al salir.

| Aplicación | Responsabilidad y duración del estado |
|---|---|
| Login | El montaje requiere `acceso.ingresar`. Solo el Shell envía las credenciales y gestiona la sesión. El [arranque independiente](posta-login-mf/src/bootstrap.ts) muestra el formulario en modo de lectura e indica que el ingreso se realiza desde Posta. |
| Admisión | El borrador pasa a memoria del Shell durante el desmontaje si la cuenta sigue siendo la misma. Si un 409 trae un cobro actualizado, el operador debe volver a aceptarlo antes de registrar. |
| Ventas | El [servicio de la página](posta-ventas-mf/src/app/features/ventas/services/ventas.service.ts) cancela la búsqueda anterior al cambiar de filtro y conserva el listado al cerrar un documento. |
| Tarifas | El [servicio de la página](posta-tarifas-mf/src/app/features/tarifas/services/tarifas.service.ts) valida la versión recibida y publica los cambios confirmados mediante el Shell. El editor conserva los cambios locales durante un conflicto. |

El [contrato de navegación](posta-mf-contrato/src/models/navegacion/navegacion-shell.model.ts) permite que Admisión pida un enlace a Tarifas y Ventas pida uno a Nuevo envío. Cada MF usa la dirección recibida en `href` y entrega el clic a `navegacion.ir(ruta, evento)`. El Shell verifica que la visita siga activa y que la ruta esté autorizada. Los clics con teclas modificadoras quedan a cargo del navegador. Si falta el destino, el MF omite el enlace.

El Shell proporciona la hoja de estilos del documento y los recursos que usan los remotos montados. En modo independiente cada aplicación usa su propia hoja global y sus recursos. El Shell contiene el [visor de documentos](posta-shell/src/app/shared/components/documentos/components/vista-documento/vista-documento.component.ts) y los [estilos de impresión](posta-shell/src/styles/impresion.css).

### Carga y estados de página

El documento del [Shell](posta-shell/src/index.html) contiene el único indicador de carga del portal. Se abre al iniciar la federación. Después, [CargaService](posta-shell/src/app/core/carga/services/carga.service.ts) coordina la navegación, el montaje de los MF y las solicitudes interactivas. Si se solapan varias operaciones, el indicador permanece visible hasta que finaliza la última. Retirar una visita cancela su participación en el contador. El sondeo de tarifas en segundo plano permite seguir editando el envío.

Los interceptores federados de Admisión, Ventas y Tarifas registran cada operación mediante [`ServiciosShell.carga`](posta-mf-contrato/src/models/carga/carga-shell.model.ts). La llamada a `iniciar()` devuelve una función que RxJS ejecuta en `finalize` al completar, fallar o cancelar la petición. Login delega el ingreso al Shell, que ya gestiona esa petición. Al abrir un MF por separado, sus consultas funcionan sin indicador de carga.

Si un módulo no se puede abrir, el [contenedor](posta-shell/src/app/layout/components/contenedor-mf/contenedor-mf.component.html) muestra el estado vacío y ofrece volver a intentar el montaje. Admisión, Ventas y Tarifas usan su propio `EstadoVacioComponent` cuando falta el contenido de una sección. Los errores de un campo o de un documento se muestran junto a los datos que siguen disponibles. Si el arranque falla antes de que Angular pueda renderizar la página, el documento ofrece volver a cargar la aplicación.

### Confirmaciones y avisos

Los interceptores de los tres MF protegidos comunican el estado de la respuesta y el alcance del aviso mediante [`informarErrorHttp`](posta-mf-contrato/src/models/servicios/servicios-shell.model.ts). El Shell comprueba que la visita y la cuenta sigan vigentes antes de actuar. Una respuesta `401` vence la sesión de esa cuenta. Las lecturas y las consultas en segundo plano usan `local` y las escrituras interactivas usan `global`. Solo estas últimas pueden generar un aviso de red o servicio.

El [Shell](posta-shell/src/app/core/modales/services/modal.service.ts) presenta una solicitud a la vez, agrupa los avisos de red idénticos y descarta las decisiones pendientes cuando termina la visita. La [clasificación de errores](posta-shell/src/app/core/modales/utils/aviso-http.util.ts) distingue el estado `0` de los errores `5xx`. Los errores de validación y los conflictos se resuelven en cada pantalla. El cierre de sesión conserva su propio reintento en el Shell.

Admisión usa el [contrato de modales](posta-mf-contrato/src/models/modales/modales-shell.model.ts) para solicitar al Shell la confirmación del borrado o de la venta. Solo continúa si recibe `ResultadoModal.Confirmado`. Si cambia la tarifa, retira la pregunta de venta. Antes del registro comprueba otra vez el importe y los datos.

El [arranque independiente](posta-admision-mf/src/bootstrap.ts) de Admisión permite cotizar y revisar el envío. Sin el servicio de modales del Shell, [Nuevo envío](posta-admision-mf/src/app/features/nuevo-envio/pages/nuevo-envio-page/nuevo-envio-page.component.ts) deshabilita **Limpiar datos** y **Confirmar venta**. Para usar esas acciones, abre Nuevo envío desde el Shell de Posta.

### Guía y factura

Admisión conserva el [comprobante de venta](posta-admision-mf/src/app/features/nuevo-envio/components/venta-confirmada/venta-confirmada.component.html) y entrega el envío confirmado al Shell. Ventas entrega el detalle histórico. Ambos eligen la hoja inicial mediante [`documentos.abrir({ tipo, envio })`](posta-mf-contrato/src/models/documentos/documentos-shell.model.ts). El [servicio de documentos](posta-shell/src/app/core/documentos/services/documentos.service.ts) mantiene un único visor en el área privada y libera la referencia al cerrar o al terminar la visita. El usuario puede alternar entre la guía y la factura antes de imprimir. La impresión requiere entrar desde el Shell.

### 📁 Estructura de directorios

<details>
<summary>Fuentes y configuración de los seis proyectos</summary>

```text
posta-frontend/
├── .github/
│   └── workflows/
│       └── produccion.yml
├── posta-admision-mf/
│   ├── docs/
│   │   ├── arquitectura.md
│   │   ├── integracion-shell.md
│   │   └── verificacion.md
│   ├── public/
│   │   └── recursos/
│   │       ├── archivo-latin-wght-normal.woff2
│   │       ├── fontsource-variable-archivo-LICENCIA.txt
│   │       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│   │       ├── instrument-sans-latin-wght-normal.woff2
│   │       ├── paquete.svg
│   │       ├── posta.svg
│   │       ├── reparto.svg
│   │       └── sin-ciudades.svg
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── integracion-shell/
│   │   │   │   │   ├── tokens/
│   │   │   │   │   │   ├── contexto-shell.token.ts
│   │   │   │   │   │   └── servicios-shell.token.ts
│   │   │   │   │   ├── montar.spec.ts
│   │   │   │   │   └── montar.ts
│   │   │   │   └── interceptors/
│   │   │   │       ├── tokens/
│   │   │   │       │   └── segundo-plano.token.ts
│   │   │   │       ├── admision.interceptor.spec.ts
│   │   │   │       └── admision.interceptor.ts
│   │   │   ├── features/
│   │   │   │   └── nuevo-envio/
│   │   │   │       ├── components/
│   │   │   │       │   ├── datos-paquete/
│   │   │   │       │   │   ├── datos-paquete.component.css
│   │   │   │       │   │   ├── datos-paquete.component.html
│   │   │   │       │   │   ├── datos-paquete.component.spec.ts
│   │   │   │       │   │   └── datos-paquete.component.ts
│   │   │   │       │   ├── datos-persona/
│   │   │   │       │   │   ├── enums/
│   │   │   │       │   │   │   └── estado-cliente.enum.ts
│   │   │   │       │   │   ├── datos-persona.component.css
│   │   │   │       │   │   ├── datos-persona.component.html
│   │   │   │       │   │   ├── datos-persona.component.spec.ts
│   │   │   │       │   │   └── datos-persona.component.ts
│   │   │   │       │   ├── desglose-cobro/
│   │   │   │       │   │   ├── desglose-cobro.component.css
│   │   │   │       │   │   ├── desglose-cobro.component.html
│   │   │   │       │   │   ├── desglose-cobro.component.spec.ts
│   │   │   │       │   │   └── desglose-cobro.component.ts
│   │   │   │       │   ├── revision-envio/
│   │   │   │       │   │   ├── revision-envio.component.css
│   │   │   │       │   │   ├── revision-envio.component.html
│   │   │   │       │   │   ├── revision-envio.component.spec.ts
│   │   │   │       │   │   └── revision-envio.component.ts
│   │   │   │       │   ├── selector-opciones/
│   │   │   │       │   │   ├── models/
│   │   │   │       │   │   │   └── opcion.model.ts
│   │   │   │       │   │   ├── selector-opciones.component.css
│   │   │   │       │   │   ├── selector-opciones.component.html
│   │   │   │       │   │   ├── selector-opciones.component.spec.ts
│   │   │   │       │   │   └── selector-opciones.component.ts
│   │   │   │       │   └── venta-confirmada/
│   │   │   │       │       ├── directives/
│   │   │   │       │       │   ├── dialogo-contenido.directive.spec.ts
│   │   │   │       │       │   └── dialogo-contenido.directive.ts
│   │   │   │       │       ├── venta-confirmada.component.css
│   │   │   │       │       ├── venta-confirmada.component.html
│   │   │   │       │       ├── venta-confirmada.component.spec.ts
│   │   │   │       │       └── venta-confirmada.component.ts
│   │   │   │       ├── config/
│   │   │   │       │   └── endpoints-admision.config.ts
│   │   │   │       ├── constants/
│   │   │   │       │   └── nuevo-envio.constants.ts
│   │   │   │       ├── models/
│   │   │   │       │   ├── admision-api.model.ts
│   │   │   │       │   └── nuevo-envio.model.ts
│   │   │   │       ├── pages/
│   │   │   │       │   └── nuevo-envio-page/
│   │   │   │       │       ├── nuevo-envio-page.component.css
│   │   │   │       │       ├── nuevo-envio-page.component.html
│   │   │   │       │       ├── nuevo-envio-page.component.spec.ts
│   │   │   │       │       └── nuevo-envio-page.component.ts
│   │   │   │       ├── pipes/
│   │   │   │       │   ├── nombre-completo.pipe.spec.ts
│   │   │   │       │   └── nombre-completo.pipe.ts
│   │   │   │       ├── services/
│   │   │   │       │   ├── admision.service.spec.ts
│   │   │   │       │   ├── admision.service.ts
│   │   │   │       │   ├── borrador-envio.service.spec.ts
│   │   │   │       │   ├── borrador-envio.service.ts
│   │   │   │       │   ├── cotizacion.service.spec.ts
│   │   │   │       │   └── cotizacion.service.ts
│   │   │   │       ├── testing/
│   │   │   │       │   └── admision.fixture.ts
│   │   │   │       ├── utils/
│   │   │   │       │   ├── cotizacion.utils.spec.ts
│   │   │   │       │   └── cotizacion.utils.ts
│   │   │   │       └── validators/
│   │   │   │           ├── admision-api.validator.spec.ts
│   │   │   │           ├── admision-api.validator.ts
│   │   │   │           ├── borrador.validator.spec.ts
│   │   │   │           ├── borrador.validator.ts
│   │   │   │           ├── paquete.validator.spec.ts
│   │   │   │           ├── paquete.validator.ts
│   │   │   │           ├── persona.validator.spec.ts
│   │   │   │           └── persona.validator.ts
│   │   │   ├── shared/
│   │   │   │   ├── components/
│   │   │   │   │   └── estado-vacio/
│   │   │   │   │       ├── estado-vacio.component.css
│   │   │   │   │       ├── estado-vacio.component.html
│   │   │   │   │       ├── estado-vacio.component.spec.ts
│   │   │   │   │       └── estado-vacio.component.ts
│   │   │   │   ├── config/
│   │   │   │   │   └── iconos.config.ts
│   │   │   │   ├── constants/
│   │   │   │   │   └── formato.constants.ts
│   │   │   │   └── directives/
│   │   │   │       ├── numero/
│   │   │   │       │   ├── enums/
│   │   │   │       │   │   └── tipo-numero.enum.ts
│   │   │   │       │   ├── numero.directive.spec.ts
│   │   │   │       │   └── numero.directive.ts
│   │   │   │       └── validacion-campo/
│   │   │   │           ├── components/
│   │   │   │           │   └── error-campo/
│   │   │   │           │       ├── error-campo.component.css
│   │   │   │           │       ├── error-campo.component.html
│   │   │   │           │       ├── error-campo.component.spec.ts
│   │   │   │           │       └── error-campo.component.ts
│   │   │   │           ├── enums/
│   │   │   │           │   └── error-campo.enum.ts
│   │   │   │           ├── validacion-campo.directive.spec.ts
│   │   │   │           └── validacion-campo.directive.ts
│   │   │   ├── app.component.css
│   │   │   ├── app.component.html
│   │   │   ├── app.component.spec.ts
│   │   │   ├── app.component.ts
│   │   │   └── app.config.ts
│   │   ├── environments/
│   │   │   └── environment.ts
│   │   ├── styles/
│   │   │   ├── base.css
│   │   │   └── tokens.css
│   │   ├── bootstrap.ts
│   │   ├── index.html
│   │   ├── main.spec.ts
│   │   ├── main.ts
│   │   └── styles.css
│   ├── .editorconfig
│   ├── .gitignore
│   ├── .prettierrc
│   ├── angular.json
│   ├── federation.config.mjs
│   ├── package-lock.json
│   ├── package.json
│   ├── proxy.conf.mjs
│   ├── README.md
│   ├── tsconfig.app.json
│   ├── tsconfig.federation.json
│   ├── tsconfig.json
│   └── tsconfig.spec.json
├── posta-login-mf/
│   ├── docs/
│   │   ├── arquitectura.md
│   │   ├── integracion-shell.md
│   │   └── verificacion.md
│   ├── public/
│   │   └── recursos/
│   │       ├── archivo-latin-wght-normal.woff2
│   │       ├── despacho.svg
│   │       ├── fontsource-variable-archivo-LICENCIA.txt
│   │       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│   │       ├── instrument-sans-latin-wght-normal.woff2
│   │       ├── logo-posta.svg
│   │       └── posta.svg
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   └── integracion-shell/
│   │   │   │       ├── tokens/
│   │   │   │       │   ├── acceso.token.ts
│   │   │   │       │   └── contexto-shell.token.ts
│   │   │   │       ├── montar.spec.ts
│   │   │   │       └── montar.ts
│   │   │   ├── features/
│   │   │   │   └── acceso/
│   │   │   │       ├── components/
│   │   │   │       │   └── formulario-ingreso/
│   │   │   │       │       ├── formulario-ingreso.component.css
│   │   │   │       │       ├── formulario-ingreso.component.html
│   │   │   │       │       ├── formulario-ingreso.component.spec.ts
│   │   │   │       │       └── formulario-ingreso.component.ts
│   │   │   │       └── pages/
│   │   │   │           └── acceso-page/
│   │   │   │               ├── acceso-page.component.css
│   │   │   │               ├── acceso-page.component.html
│   │   │   │               ├── acceso-page.component.spec.ts
│   │   │   │               └── acceso-page.component.ts
│   │   │   ├── app.component.html
│   │   │   ├── app.component.spec.ts
│   │   │   ├── app.component.ts
│   │   │   └── app.config.ts
│   │   ├── styles/
│   │   │   ├── base.css
│   │   │   └── tokens.css
│   │   ├── bootstrap.ts
│   │   ├── index.html
│   │   ├── main.spec.ts
│   │   ├── main.ts
│   │   └── styles.css
│   ├── .editorconfig
│   ├── .gitignore
│   ├── .prettierrc
│   ├── angular.json
│   ├── federation.config.mjs
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   ├── tsconfig.app.json
│   ├── tsconfig.federation.json
│   ├── tsconfig.json
│   └── tsconfig.spec.json
├── posta-mf-contrato/
│   ├── docs/
│   │   ├── acceso.md
│   │   ├── arquitectura.md
│   │   ├── carga.md
│   │   ├── casos-de-uso.md
│   │   ├── ciclo-de-vida.md
│   │   ├── documentos.md
│   │   ├── eventos.md
│   │   ├── integracion.md
│   │   ├── modales.md
│   │   ├── navegacion.md
│   │   ├── pruebas.md
│   │   ├── publicacion.md
│   │   └── sesion.md
│   ├── src/
│   │   ├── constants/
│   │   │   ├── contrato.constants.spec.mjs
│   │   │   └── contrato.constants.ts
│   │   ├── enums/
│   │   │   ├── acceso/
│   │   │   │   ├── resultado-ingreso.enum.spec.mjs
│   │   │   │   └── resultado-ingreso.enum.ts
│   │   │   ├── documentos/
│   │   │   │   ├── tipo-documento-venta.enum.spec.mjs
│   │   │   │   └── tipo-documento-venta.enum.ts
│   │   │   ├── modales/
│   │   │   │   ├── resultado-modal.enum.spec.mjs
│   │   │   │   ├── resultado-modal.enum.ts
│   │   │   │   ├── tipo-modal.enum.spec.mjs
│   │   │   │   └── tipo-modal.enum.ts
│   │   │   └── navegacion/
│   │   │       ├── destino-portal.enum.spec.mjs
│   │   │       └── destino-portal.enum.ts
│   │   ├── models/
│   │   │   ├── acceso/
│   │   │   │   ├── acceso-shell.model.spec.ts
│   │   │   │   └── acceso-shell.model.ts
│   │   │   ├── carga/
│   │   │   │   ├── carga-shell.model.spec.ts
│   │   │   │   └── carga-shell.model.ts
│   │   │   ├── ciclo-de-vida/
│   │   │   │   ├── contexto-shell.model.spec.ts
│   │   │   │   ├── contexto-shell.model.ts
│   │   │   │   ├── modulo-microfrontend.model.spec.ts
│   │   │   │   └── modulo-microfrontend.model.ts
│   │   │   ├── documentos/
│   │   │   │   ├── documentos-shell.model.spec.ts
│   │   │   │   └── documentos-shell.model.ts
│   │   │   ├── eventos/
│   │   │   │   ├── cambios-tarifa.model.spec.ts
│   │   │   │   └── cambios-tarifa.model.ts
│   │   │   ├── modales/
│   │   │   │   ├── modales-shell.model.spec.ts
│   │   │   │   └── modales-shell.model.ts
│   │   │   ├── navegacion/
│   │   │   │   ├── navegacion-shell.model.spec.ts
│   │   │   │   └── navegacion-shell.model.ts
│   │   │   ├── servicios/
│   │   │   │   ├── servicios-shell.model.spec.ts
│   │   │   │   └── servicios-shell.model.ts
│   │   │   └── sesion/
│   │   │       ├── sesion-shell.model.spec.ts
│   │   │       └── sesion-shell.model.ts
│   │   ├── validators/
│   │   │   ├── montaje.validator.spec.mjs
│   │   │   ├── montaje.validator.spec.ts
│   │   │   └── montaje.validator.ts
│   │   ├── index.spec.mjs
│   │   ├── index.spec.ts
│   │   └── index.ts
│   ├── .gitignore
│   ├── .prettierrc
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   ├── tsconfig.json
│   └── tsconfig.test.json
├── posta-shell/
│   ├── .vscode/
│   │   ├── extensions.json
│   │   ├── launch.json
│   │   └── tasks.json
│   ├── docs/
│   │   ├── arquitectura.md
│   │   ├── documentos.md
│   │   ├── integracion-mf.md
│   │   └── verificacion.md
│   ├── public/
│   │   └── recursos/
│   │       ├── archivo-latin-wght-normal.woff2
│   │       ├── despacho.svg
│   │       ├── fontsource-variable-archivo-LICENCIA.txt
│   │       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│   │       ├── instrument-sans-latin-wght-normal.woff2
│   │       ├── logo-posta.svg
│   │       ├── paquete.svg
│   │       ├── posta.svg
│   │       ├── reparto.svg
│   │       ├── sin-ciudades.svg
│   │       ├── sin-coincidencias.svg
│   │       └── sin-ventas.svg
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── autenticacion/
│   │   │   │   │   ├── config/
│   │   │   │   │   │   └── endpoints-sesion.config.ts
│   │   │   │   │   ├── guards/
│   │   │   │   │   │   ├── sesion.guard.spec.ts
│   │   │   │   │   │   └── sesion.guard.ts
│   │   │   │   │   ├── models/
│   │   │   │   │   │   └── sesion.model.ts
│   │   │   │   │   ├── services/
│   │   │   │   │   │   ├── sesion.service.spec.ts
│   │   │   │   │   │   └── sesion.service.ts
│   │   │   │   │   ├── testing/
│   │   │   │   │   │   └── sesion.fixture.ts
│   │   │   │   │   └── validators/
│   │   │   │   │       ├── sesion.validator.spec.ts
│   │   │   │   │       └── sesion.validator.ts
│   │   │   │   ├── carga/
│   │   │   │   │   └── services/
│   │   │   │   │       ├── carga.service.spec.ts
│   │   │   │   │       └── carga.service.ts
│   │   │   │   ├── config/
│   │   │   │   │   └── rutas.config.ts
│   │   │   │   ├── documentos/
│   │   │   │   │   ├── models/
│   │   │   │   │   │   └── documento-abierto.model.ts
│   │   │   │   │   ├── services/
│   │   │   │   │   │   ├── documentos.service.spec.ts
│   │   │   │   │   │   └── documentos.service.ts
│   │   │   │   │   └── testing/
│   │   │   │   │       └── documento.fixture.ts
│   │   │   │   ├── interceptors/
│   │   │   │   │   ├── respuesta.interceptor.spec.ts
│   │   │   │   │   └── respuesta.interceptor.ts
│   │   │   │   ├── microfrontends/
│   │   │   │   │   ├── catalogo/
│   │   │   │   │   │   ├── config/
│   │   │   │   │   │   │   └── catalogo-mf.config.ts
│   │   │   │   │   │   └── guards/
│   │   │   │   │   │       ├── salida-mf.guard.spec.ts
│   │   │   │   │   │       └── salida-mf.guard.ts
│   │   │   │   │   ├── ciclo-de-vida/
│   │   │   │   │   │   ├── enums/
│   │   │   │   │   │   │   └── estado-mf.enum.ts
│   │   │   │   │   │   ├── models/
│   │   │   │   │   │   │   └── visita-mf.model.ts
│   │   │   │   │   │   ├── services/
│   │   │   │   │   │   │   ├── orquestador-mf.service.spec.ts
│   │   │   │   │   │   │   ├── orquestador-mf.service.ts
│   │   │   │   │   │   │   ├── servicios-mf.service.spec.ts
│   │   │   │   │   │   │   └── servicios-mf.service.ts
│   │   │   │   │   │   └── utils/
│   │   │   │   │   │       ├── cambios-tarifa.util.spec.ts
│   │   │   │   │   │       └── cambios-tarifa.util.ts
│   │   │   │   │   ├── federacion/
│   │   │   │   │   │   ├── services/
│   │   │   │   │   │   │   ├── cargador-remoto.service.spec.ts
│   │   │   │   │   │   │   └── cargador-remoto.service.ts
│   │   │   │   │   │   ├── tokens/
│   │   │   │   │   │   │   └── federacion.token.ts
│   │   │   │   │   │   └── validators/
│   │   │   │   │   │       ├── modulo-mf.validator.spec.ts
│   │   │   │   │   │       └── modulo-mf.validator.ts
│   │   │   │   │   └── models/
│   │   │   │   │       └── definicion-mf.model.ts
│   │   │   │   └── modales/
│   │   │   │       ├── models/
│   │   │   │       │   └── modal-pendiente.model.ts
│   │   │   │       ├── services/
│   │   │   │       │   ├── modal.service.spec.ts
│   │   │   │       │   └── modal.service.ts
│   │   │   │       └── utils/
│   │   │   │           ├── aviso-http.util.spec.ts
│   │   │   │           └── aviso-http.util.ts
│   │   │   ├── features/
│   │   │   │   ├── acceso/
│   │   │   │   │   └── pages/
│   │   │   │   │       └── acceso-page/
│   │   │   │   │           ├── acceso-page.component.html
│   │   │   │   │           ├── acceso-page.component.spec.ts
│   │   │   │   │           └── acceso-page.component.ts
│   │   │   │   └── microfrontend/
│   │   │   │       └── pages/
│   │   │   │           └── microfrontend-page/
│   │   │   │               ├── microfrontend-page.component.html
│   │   │   │               ├── microfrontend-page.component.spec.ts
│   │   │   │               └── microfrontend-page.component.ts
│   │   │   ├── layout/
│   │   │   │   ├── components/
│   │   │   │   │   ├── barra-navegacion/
│   │   │   │   │   │   ├── barra-navegacion.component.css
│   │   │   │   │   │   ├── barra-navegacion.component.html
│   │   │   │   │   │   ├── barra-navegacion.component.spec.ts
│   │   │   │   │   │   └── barra-navegacion.component.ts
│   │   │   │   │   └── contenedor-mf/
│   │   │   │   │       ├── testing/
│   │   │   │   │       │   └── contenedor-mf.fixture.ts
│   │   │   │   │       ├── contenedor-mf.component.css
│   │   │   │   │       ├── contenedor-mf.component.html
│   │   │   │   │       ├── contenedor-mf.component.spec.ts
│   │   │   │   │       └── contenedor-mf.component.ts
│   │   │   │   └── shell-layout/
│   │   │   │       ├── shell-layout.component.css
│   │   │   │       ├── shell-layout.component.html
│   │   │   │       ├── shell-layout.component.spec.ts
│   │   │   │       └── shell-layout.component.ts
│   │   │   ├── shared/
│   │   │   │   ├── components/
│   │   │   │   │   ├── documentos/
│   │   │   │   │   │   ├── components/
│   │   │   │   │   │   │   ├── factura/
│   │   │   │   │   │   │   │   ├── utils/
│   │   │   │   │   │   │   │   │   ├── codigo-qr.util.spec.ts
│   │   │   │   │   │   │   │   │   └── codigo-qr.util.ts
│   │   │   │   │   │   │   │   ├── factura.component.css
│   │   │   │   │   │   │   │   ├── factura.component.html
│   │   │   │   │   │   │   │   ├── factura.component.spec.ts
│   │   │   │   │   │   │   │   └── factura.component.ts
│   │   │   │   │   │   │   ├── formato-documento/
│   │   │   │   │   │   │   │   ├── formato-documento.component.css
│   │   │   │   │   │   │   │   ├── formato-documento.component.html
│   │   │   │   │   │   │   │   ├── formato-documento.component.spec.ts
│   │   │   │   │   │   │   │   └── formato-documento.component.ts
│   │   │   │   │   │   │   ├── guia/
│   │   │   │   │   │   │   │   ├── utils/
│   │   │   │   │   │   │   │   │   ├── codigo-barras.util.spec.ts
│   │   │   │   │   │   │   │   │   └── codigo-barras.util.ts
│   │   │   │   │   │   │   │   ├── guia.component.css
│   │   │   │   │   │   │   │   ├── guia.component.html
│   │   │   │   │   │   │   │   ├── guia.component.spec.ts
│   │   │   │   │   │   │   │   └── guia.component.ts
│   │   │   │   │   │   │   └── vista-documento/
│   │   │   │   │   │   │       ├── vista-documento.component.css
│   │   │   │   │   │   │       ├── vista-documento.component.html
│   │   │   │   │   │   │       ├── vista-documento.component.spec.ts
│   │   │   │   │   │   │       └── vista-documento.component.ts
│   │   │   │   │   │   ├── constants/
│   │   │   │   │   │   │   └── formato.constants.ts
│   │   │   │   │   │   └── pipes/
│   │   │   │   │   │       ├── nombre-completo.pipe.spec.ts
│   │   │   │   │   │       └── nombre-completo.pipe.ts
│   │   │   │   │   ├── estado-vacio/
│   │   │   │   │   │   ├── estado-vacio.component.css
│   │   │   │   │   │   ├── estado-vacio.component.html
│   │   │   │   │   │   ├── estado-vacio.component.spec.ts
│   │   │   │   │   │   └── estado-vacio.component.ts
│   │   │   │   │   └── modal/
│   │   │   │   │       ├── modal.component.css
│   │   │   │   │       ├── modal.component.html
│   │   │   │   │       ├── modal.component.spec.ts
│   │   │   │   │       └── modal.component.ts
│   │   │   │   ├── config/
│   │   │   │   │   └── iconos.config.ts
│   │   │   │   └── testing/
│   │   │   │       └── dialogo.fixture.ts
│   │   │   ├── app.component.html
│   │   │   ├── app.component.spec.ts
│   │   │   ├── app.component.ts
│   │   │   ├── app.config.ts
│   │   │   ├── app.routes.spec.ts
│   │   │   └── app.routes.ts
│   │   ├── environments/
│   │   │   └── environment.ts
│   │   ├── styles/
│   │   │   ├── base.css
│   │   │   ├── carga.css
│   │   │   ├── impresion.css
│   │   │   └── tokens.css
│   │   ├── bootstrap.ts
│   │   ├── index.html
│   │   ├── main.spec.ts
│   │   ├── main.ts
│   │   └── styles.css
│   ├── .editorconfig
│   ├── .gitignore
│   ├── .prettierrc
│   ├── angular.json
│   ├── federation.config.mjs
│   ├── package-lock.json
│   ├── package.json
│   ├── proxy.conf.mjs
│   ├── README.md
│   ├── tsconfig.app.json
│   ├── tsconfig.federation.json
│   ├── tsconfig.json
│   └── tsconfig.spec.json
├── posta-tarifas-mf/
│   ├── docs/
│   │   ├── arquitectura.md
│   │   ├── integracion-shell.md
│   │   └── verificacion.md
│   ├── public/
│   │   └── recursos/
│   │       ├── archivo-latin-wght-normal.woff2
│   │       ├── fontsource-variable-archivo-LICENCIA.txt
│   │       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│   │       ├── instrument-sans-latin-wght-normal.woff2
│   │       ├── posta.svg
│   │       └── reparto.svg
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── integracion-shell/
│   │   │   │   │   ├── tokens/
│   │   │   │   │   │   ├── contexto-shell.token.ts
│   │   │   │   │   │   └── servicios-shell.token.ts
│   │   │   │   │   ├── montar.spec.ts
│   │   │   │   │   └── montar.ts
│   │   │   │   └── interceptors/
│   │   │   │       ├── tarifas.interceptor.spec.ts
│   │   │   │       └── tarifas.interceptor.ts
│   │   │   ├── features/
│   │   │   │   └── tarifas/
│   │   │   │       ├── components/
│   │   │   │       │   ├── estado-vacio/
│   │   │   │       │   │   ├── estado-vacio.component.css
│   │   │   │       │   │   ├── estado-vacio.component.html
│   │   │   │       │   │   ├── estado-vacio.component.spec.ts
│   │   │   │       │   │   └── estado-vacio.component.ts
│   │   │   │       │   └── formulario-tarifa/
│   │   │   │       │       ├── directives/
│   │   │   │       │       │   ├── numero/
│   │   │   │       │       │   │   ├── enums/
│   │   │   │       │       │   │   │   └── tipo-numero.enum.ts
│   │   │   │       │       │   │   ├── numero.directive.spec.ts
│   │   │   │       │       │   │   └── numero.directive.ts
│   │   │   │       │       │   └── validacion-campo/
│   │   │   │       │       │       ├── components/
│   │   │   │       │       │       │   └── error-campo/
│   │   │   │       │       │       │       ├── error-campo.component.css
│   │   │   │       │       │       │       ├── error-campo.component.html
│   │   │   │       │       │       │       ├── error-campo.component.spec.ts
│   │   │   │       │       │       │       └── error-campo.component.ts
│   │   │   │       │       │       ├── validacion-campo.directive.spec.ts
│   │   │   │       │       │       └── validacion-campo.directive.ts
│   │   │   │       │       ├── utils/
│   │   │   │       │       │   ├── formulario-tarifa.utils.spec.ts
│   │   │   │       │       │   └── formulario-tarifa.utils.ts
│   │   │   │       │       ├── validators/
│   │   │   │       │       │   ├── formulario-tarifa.validator.spec.ts
│   │   │   │       │       │   └── formulario-tarifa.validator.ts
│   │   │   │       │       ├── formulario-tarifa.component.css
│   │   │   │       │       ├── formulario-tarifa.component.html
│   │   │   │       │       ├── formulario-tarifa.component.spec.ts
│   │   │   │       │       └── formulario-tarifa.component.ts
│   │   │   │       ├── config/
│   │   │   │       │   └── endpoints-tarifas.config.ts
│   │   │   │       ├── enums/
│   │   │   │       │   └── tarifa.enum.ts
│   │   │   │       ├── models/
│   │   │   │       │   └── tarifa.model.ts
│   │   │   │       ├── pages/
│   │   │   │       │   └── tarifas-page/
│   │   │   │       │       ├── tarifas-page.component.css
│   │   │   │       │       ├── tarifas-page.component.html
│   │   │   │       │       ├── tarifas-page.component.spec.ts
│   │   │   │       │       └── tarifas-page.component.ts
│   │   │   │       ├── services/
│   │   │   │       │   ├── tarifas.service.spec.ts
│   │   │   │       │   └── tarifas.service.ts
│   │   │   │       ├── testing/
│   │   │   │       │   └── tarifa.fixture.ts
│   │   │   │       └── validators/
│   │   │   │           ├── tarifa.validator.spec.ts
│   │   │   │           └── tarifa.validator.ts
│   │   │   ├── shared/
│   │   │   │   ├── config/
│   │   │   │   │   └── iconos.config.ts
│   │   │   │   └── constants/
│   │   │   │       └── formato.constants.ts
│   │   │   ├── app.component.css
│   │   │   ├── app.component.html
│   │   │   ├── app.component.spec.ts
│   │   │   ├── app.component.ts
│   │   │   └── app.config.ts
│   │   ├── environments/
│   │   │   └── environment.ts
│   │   ├── styles/
│   │   │   ├── base.css
│   │   │   └── tokens.css
│   │   ├── bootstrap.ts
│   │   ├── index.html
│   │   ├── main.spec.ts
│   │   ├── main.ts
│   │   └── styles.css
│   ├── .editorconfig
│   ├── .gitignore
│   ├── .prettierrc
│   ├── angular.json
│   ├── federation.config.mjs
│   ├── package-lock.json
│   ├── package.json
│   ├── proxy.conf.mjs
│   ├── README.md
│   ├── tsconfig.app.json
│   ├── tsconfig.federation.json
│   ├── tsconfig.json
│   └── tsconfig.spec.json
├── posta-ventas-mf/
│   ├── docs/
│   │   ├── arquitectura.md
│   │   ├── integracion-shell.md
│   │   └── verificacion.md
│   ├── public/
│   │   └── recursos/
│   │       ├── archivo-latin-wght-normal.woff2
│   │       ├── fontsource-variable-archivo-LICENCIA.txt
│   │       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│   │       ├── instrument-sans-latin-wght-normal.woff2
│   │       ├── posta.svg
│   │       ├── sin-coincidencias.svg
│   │       └── sin-ventas.svg
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── integracion-shell/
│   │   │   │   │   ├── tokens/
│   │   │   │   │   │   ├── contexto-shell.token.ts
│   │   │   │   │   │   └── servicios-shell.token.ts
│   │   │   │   │   ├── montar.spec.ts
│   │   │   │   │   └── montar.ts
│   │   │   │   └── interceptors/
│   │   │   │       ├── ventas.interceptor.spec.ts
│   │   │   │       └── ventas.interceptor.ts
│   │   │   ├── features/
│   │   │   │   └── ventas/
│   │   │   │       ├── components/
│   │   │   │       │   ├── estado-vacio/
│   │   │   │       │   │   ├── estado-vacio.component.css
│   │   │   │       │   │   ├── estado-vacio.component.html
│   │   │   │       │   │   ├── estado-vacio.component.spec.ts
│   │   │   │       │   │   └── estado-vacio.component.ts
│   │   │   │       │   └── listado-ventas/
│   │   │   │       │       ├── listado-ventas.component.css
│   │   │   │       │       ├── listado-ventas.component.html
│   │   │   │       │       ├── listado-ventas.component.spec.ts
│   │   │   │       │       └── listado-ventas.component.ts
│   │   │   │       ├── config/
│   │   │   │       │   └── endpoints-ventas.config.ts
│   │   │   │       ├── constants/
│   │   │   │       │   └── consulta-ventas.constants.ts
│   │   │   │       ├── enums/
│   │   │   │       │   └── ventas.enum.ts
│   │   │   │       ├── mappers/
│   │   │   │       │   ├── pagina-de-envio.mapper.spec.ts
│   │   │   │       │   └── pagina-de-envio.mapper.ts
│   │   │   │       ├── models/
│   │   │   │       │   ├── ventas-api.model.ts
│   │   │   │       │   └── ventas.model.ts
│   │   │   │       ├── pages/
│   │   │   │       │   └── ventas-page/
│   │   │   │       │       ├── constants/
│   │   │   │       │       │   └── ventas-page.constants.ts
│   │   │   │       │       ├── ventas-page.component.css
│   │   │   │       │       ├── ventas-page.component.html
│   │   │   │       │       ├── ventas-page.component.spec.ts
│   │   │   │       │       └── ventas-page.component.ts
│   │   │   │       ├── services/
│   │   │   │       │   ├── ventas.service.spec.ts
│   │   │   │       │   └── ventas.service.ts
│   │   │   │       ├── testing/
│   │   │   │       │   └── ventas.fixture.ts
│   │   │   │       └── validators/
│   │   │   │           ├── guia.validator.spec.ts
│   │   │   │           └── guia.validator.ts
│   │   │   ├── shared/
│   │   │   │   ├── config/
│   │   │   │   │   └── iconos.config.ts
│   │   │   │   └── constants/
│   │   │   │       └── formato.constants.ts
│   │   │   ├── app.component.css
│   │   │   ├── app.component.html
│   │   │   ├── app.component.spec.ts
│   │   │   ├── app.component.ts
│   │   │   └── app.config.ts
│   │   ├── environments/
│   │   │   └── environment.ts
│   │   ├── styles/
│   │   │   ├── base.css
│   │   │   └── tokens.css
│   │   ├── bootstrap.ts
│   │   ├── index.html
│   │   ├── main.spec.ts
│   │   ├── main.ts
│   │   └── styles.css
│   ├── .editorconfig
│   ├── .gitignore
│   ├── .prettierrc
│   ├── angular.json
│   ├── federation.config.mjs
│   ├── package-lock.json
│   ├── package.json
│   ├── proxy.conf.mjs
│   ├── README.md
│   ├── tsconfig.app.json
│   ├── tsconfig.federation.json
│   ├── tsconfig.json
│   └── tsconfig.spec.json
├── .gitignore
├── compilar.mjs
├── proxy-api.mjs
├── README.md
└── vercel.json
```

</details>

## ⚙️ Requisitos previos y bases de datos

| Recurso | Configuración |
|---|---|
| Node.js | Desarrollo con 24.19.0. Angular admite `^22.22.3`, `^24.15.0` o `>=26.0.0`. |
| npm | Las aplicaciones declaran `npm@12.2.2`. Cada instalación usa el lockfile de su carpeta. |
| Backend local | Tres API de .NET 10 con perfiles HTTPS de desarrollo. Las conexiones `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura` a PostgreSQL 17 pertenecen a los servicios de backend. |

<a id="inicio-local"></a>

## 🚀 Inicio rápido y despliegue local

### 1. Preparar las dependencias

Desde una copia del [repositorio](https://github.com/JorgeQ12/posta-frontend), ejecuta en la raíz de `posta-frontend` con Node y npm instalados.

```bash
node compilar.mjs instalar
```

El [script](compilar.mjs) instala y compila el contrato primero. Las cinco aplicaciones lo consumen mediante `file:../posta-mf-contrato`. Cada una instala sus dependencias con `npm ci`. Para producir los archivos estáticos basta con ejecutar [la compilación](#despliegue). Las API solo son necesarias para usar las pantallas con datos.

### 2. Preparar las API para el uso local

Sigue [las instrucciones del backend](https://github.com/JorgeQ12/posta-backend#readme) para inicializar PostgreSQL, configurar cada `appsettings.Local.json` y disponer de una cuenta local autorizada. Comprueba el certificado mediante `dotnet dev-certs https --check --trust`. Abre las soluciones en Visual Studio y ejecuta los proyectos `.Api` con los perfiles HTTPS.

| Servicio | Swagger local | Contrato OpenAPI |
|---|---|---|
| Seguridad | [62347](https://localhost:62347/swagger/index.html) | [Sesión](https://github.com/JorgeQ12/posta-backend/blob/main/DOTNET_Seguridad_MS/DOTNET_Seguridad.Api/wwwroot/openapi.yaml) |
| Tarifas | [62369](https://localhost:62369/swagger/index.html) | [Tarifas y cotización](https://github.com/JorgeQ12/posta-backend/blob/main/DOTNET_Tarifas_Envios_MS/DOTNET_Tarifas_Envios.Api/wwwroot/openapi.yaml) |
| Admisión | [62192](https://localhost:62192/swagger/index.html) | [Envíos y ventas](https://github.com/JorgeQ12/posta-backend/blob/main/DOTNET_Admision_Envios_MS/DOTNET_Admision_Envios.Api/wwwroot/openapi.yaml) |

### 3. Abrir Posta en desarrollo

Ejecuta cada comando en una terminal distinta desde `posta-frontend`.

```bash
npm --prefix posta-login-mf start
npm --prefix posta-admision-mf start
npm --prefix posta-ventas-mf start
npm --prefix posta-tarifas-mf start
npm --prefix posta-shell start
```

Entra por [el Shell](https://localhost:4200). Su proxy sirve los remotos bajo `/mf-<dominio>/` y dirige las llamadas de negocio a `/api/v1`. Para trabajar en una pantalla aislada puedes abrir el puerto de su MF. El ingreso, los enlaces entre módulos, las confirmaciones, el indicador global, la impresión de documentos y los avisos entre pestañas requieren el Shell. Las consultas y escrituras de dominio siguen sujetas a los permisos de la API.

<a id="configuracion"></a>

## 🔐 Configuración, secretos y conexiones

| Ajuste | Uso |
|---|---|
| [Configuración de Angular](posta-shell/angular.json) | `npm start` usa el perfil de desarrollo con HTTPS. `npm run build` usa producción. Los puertos del resto de aplicaciones figuran en su propio `angular.json`. |
| [Entorno](posta-shell/src/environments/environment.ts) | El Shell, Admisión, Ventas y Tarifas usan `apiUrl` con el valor público `/api/v1`. Login obtiene el servicio de ingreso durante el montaje. |
| [Proxy del Shell](posta-shell/proxy.conf.mjs) | Sirve los cuatro remotos de los puertos 4201 a 4204 y enruta las tres API. Es el único proxy local que reenvía `/api/v1/sesion`. |
| Proxies de los MF | [Admisión](posta-admision-mf/proxy.conf.mjs), [Ventas](posta-ventas-mf/proxy.conf.mjs) y [Tarifas](posta-tarifas-mf/proxy.conf.mjs) reenvían solo las rutas de su dominio en el arranque independiente. Los cuatro proxies usan [la configuración HTTPS de desarrollo](proxy-api.mjs) para adaptar el origen local al de la API y seleccionar el certificado de localhost del almacén del sistema. |
| [Sesión](posta-shell/src/app/core/autenticacion/services/sesion.service.ts) | El navegador gestiona la cookie `__Host-sesion`. El Shell conserva usuario y vencimiento en memoria. El canal de sesión avisa a otras pestañas sin enviar datos de la cuenta. |
| Backend | En desarrollo, configura el `OrigenPermitido` de cada API para su perfil HTTPS. `ConnectionStrings:Lectura`, `ConnectionStrings:Escritura`, credenciales y claves JWT permanecen en el servidor. |
| [Vercel](vercel.json) | Sirve la salida del Shell. Redirige las peticiones API a destinos fijos y mantiene las rutas de Angular. |

<a id="flujos"></a>

## Flujos de usuario

En los diagramas, cada ruta de la API lleva el prefijo `/api/v1`. El navegador se comunica con un único origen HTTPS. El proxy reenvía cada petición al servicio correspondiente.

### 1. Iniciar y recuperar la sesión

Las API aplican los permisos de la cuenta a cada consulta y escritura. Al recargar, Posta recupera la sesión si la cookie sigue vigente y descarta el borrador. Si el usuario cambia o cierra sesión en otra pestaña, Posta limpia los datos del envío y vuelve a Ingreso en las pestañas conectadas mediante `BroadcastChannel`. El canal no transporta credenciales.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant P as Posta
    participant S as Seguridad
    U->>P: Ingresa usuario y clave
    P->>S: POST /sesion
    alt Credenciales válidas
        S-->>P: 200 · Cookie HttpOnly, usuario, rol y permisos
        P-->>U: Abre Nuevo envío
    else Credenciales incorrectas
        S-->>P: 401
        P-->>U: Pide corregir los datos de ingreso
    end
    opt Recarga de una ruta protegida
        P->>S: GET /sesion con cookie
        alt Sesión vigente
            S-->>P: 200 · Datos de la sesión
            P-->>U: Abre la página solicitada
        else Sesión ausente o vencida
            S-->>P: 401
            P-->>U: Vuelve a Ingreso
        end
    end
```

### 2. Cotizar y confirmar una venta

**La guía se asigna al registrar la venta.** Al completar el peso, el valor declarado y las dimensiones, Posta muestra una estimación y consulta el cobro vigente en Tarifas. La revisión reúne el paquete y los datos de ambas personas antes de confirmar.

```mermaid
sequenceDiagram
    actor O as Operador
    participant P as Posta
    participant T as Tarifas
    participant A as Admisión
    P->>T: AdmisionService.consultarTarifa · GET /tarifas/vigente
    T-->>P: Precios, rangos y límites
    O->>P: Ingresa peso, valor y medidas
    P->>T: AdmisionService.cotizar · POST /envios/cotizacion
    T-->>P: 200 · Desglose y total
    loop Remitente y destinatario
        O->>P: Selecciona tipo y escribe el número de documento
        P->>A: GET /clientes con tipoDocumento y documento
        alt El cliente tiene envíos anteriores
            A-->>P: 200 · Datos de su última guía
            P-->>O: Muestra los datos en modo lectura
            opt Necesita corregir los datos
                O->>P: Elige Editar datos para este envío
            end
        else Primer envío
            A-->>P: 404 · Cliente sin envíos
            O->>P: Ingresa los datos personales
        else Falla la consulta
            P-->>O: Ofrece reintentar o ingresar los datos manualmente
        end
        O->>P: Confirma o corrige la ciudad y la dirección
    end
    O->>P: Revisa el envío y acepta el total
    P->>A: POST /envios con totalAceptado
    A->>T: Recalcula el cobro del paquete
    T-->>A: Total vigente
    alt Coincide con el importe aceptado
        A-->>P: 201 · Guía y detalle de la venta
        P-->>O: Venta confirmada
    else Cambió la tarifa
        A-->>P: 409 · Nueva cotización
        P-->>O: Conserva los datos y muestra ambos importes
        opt El cliente acepta el nuevo total
            O->>P: Confirma de nuevo
            P->>A: POST /envios con el nuevo total
            A->>T: Valida otra vez la tarifa
            T-->>A: Total vigente
            A-->>P: 201 si coincide o 409 si volvió a cambiar
        end
    else Otra venta generó un conflicto de escritura
        A-->>P: 409 · Conflicto sin cotización
        P-->>O: Conserva el borrador e informa del conflicto
    end
```

> [!IMPORTANT]
> Un `409` con `cotizacion` requiere aceptar el nuevo total. Un `409` sin ese campo indica un conflicto de escritura. Si se interrumpe la conexión durante el registro, revisa **Ventas** antes de volver a confirmar para evitar duplicar la guía.

### 3. Buscar una venta y reimprimir

La confirmación ya incluye el detalle necesario para imprimir. Si el operador regresa más tarde, **Ventas** recupera la misma información histórica sin recalcular el precio.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant P as Ventas
    participant A as Admisión
    participant D as Visor del Shell
    U->>P: Abre Ventas
    P->>A: GET /reportes/ventas con página y tamaño
    A-->>P: 200 · Filas y total de registros
    opt Filtra por los primeros dígitos
        U->>P: Escribe al menos tres dígitos
        P->>A: GET /reportes/ventas con prefijoGuia
        A-->>P: 200 · Ventas coincidentes y total
    end
    U->>P: Solicita guía o factura
    opt El detalle de la guía aún no está disponible
        P->>A: GET /envios/{numeroGuia}
        A-->>P: 200 · Datos originales
    end
    P->>D: documentos.abrir con la hoja elegida y el envío
    D-->>U: Vista previa
    U->>D: Imprimir
    D-->>U: Diálogo del navegador en A4
```

[FormatoDocumentoComponent](posta-shell/src/app/shared/components/documentos/components/formato-documento/formato-documento.component.ts) reúne el encabezado, el total, el pie y el aviso de ambos documentos. La [plantilla de la guía](posta-shell/src/app/shared/components/documentos/components/guia/guia.component.html) presenta el número en código de barras Code 39. La [plantilla de la factura](posta-shell/src/app/shared/components/documentos/components/factura/factura.component.html) muestra al remitente como titular y contiene el QR de muestra. El QR se genera localmente con la marca, el número de guía y el total en pesos colombianos, sin datos personales.

<a id="api"></a>

## 📡 Contrato HTTP y servicios consumidos

El cliente consume **once operaciones** de las API de Seguridad, Tarifas y Admisión. El backend las expone con Carter y Minimal API. Los enlaces de cada operación conducen al archivo de configuración que usa Angular.

| Método | Ruta | API y módulo Carter | Operación | Autorización | Entrada | Respuesta |
|---|---|---|---|---|---|---|
| `POST` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Iniciar sesión](posta-shell/src/app/core/autenticacion/config/endpoints-sesion.config.ts) | Público | Usuario y clave | `200 · Sesion` |
| `GET` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Recuperar sesión](posta-shell/src/app/core/autenticacion/config/endpoints-sesion.config.ts) | Sesión válida | Sin cuerpo | `200 · Sesion` |
| `GET` | `/api/v1/ciudades` | Admisión · `CiudadEndpoints` | [Listar ciudades](posta-admision-mf/src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | envios.leer | Sin cuerpo | `200 · Ciudad[]` |
| `GET` | `/api/v1/clientes` | Admisión · `ClienteEndpoints` | [Consultar cliente](posta-admision-mf/src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | envios.registrar | Tipo y número de documento | `200 · PersonaRegistrada` o `404` |
| `GET` | `/api/v1/tarifas/vigente` | Tarifas · `TarifaEndpoints` | [Consultar la tarifa](posta-tarifas-mf/src/app/features/tarifas/config/endpoints-tarifas.config.ts) | tarifas.leer | Sin cuerpo | `200 · Tarifa` |
| `PUT` | `/api/v1/tarifas/vigente` | Tarifas · `TarifaEndpoints` | [Actualizar tarifa](posta-tarifas-mf/src/app/features/tarifas/config/endpoints-tarifas.config.ts) | tarifas.editar | Tarifa con su versión | `200 · Tarifa` |
| `POST` | `/api/v1/envios/cotizacion` | Tarifas · `EnvioEndpoints` | [Cotizar el paquete](posta-admision-mf/src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | tarifas.leer | Paquete | `200 · Cotizacion` |
| `POST` | `/api/v1/envios` | Admisión · `EnvioEndpoints` | [Confirmar la venta](posta-admision-mf/src/app/features/nuevo-envio/config/endpoints-admision.config.ts) | envios.registrar | Personas, paquete y total | `201 · Envio` |
| `GET` | `/api/v1/envios/{numeroGuia}` | Admisión · `EnvioEndpoints` | [Recuperar una guía](posta-ventas-mf/src/app/features/ventas/config/endpoints-ventas.config.ts) | envios.leer | Guía en la ruta (`string`) | `200 · Envio` |
| `GET` | `/api/v1/reportes/ventas` | Admisión · `ReporteEndpoints` | [Consultar ventas](posta-ventas-mf/src/app/features/ventas/config/endpoints-ventas.config.ts) | ventas.leer | Página, tamaño y prefijo de guía opcional | `200 · PaginaVentas` |
| `DELETE` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Cerrar sesión](posta-shell/src/app/core/autenticacion/config/endpoints-sesion.config.ts) | Sesión válida | Sin cuerpo | `204 · Sin cuerpo` |

### Ejemplos con cURL

Los ejemplos siguen el orden de una venta en el entorno local. Usa Bash o Git Bash en la carpeta del frontend y mantén la misma terminal hasta cerrar la sesión. El comando de inicio de sesión guarda la cookie en un archivo temporal. Las fechas, los números de guía y las tarifas de las respuestas son ejemplos del contrato.

```bash
seguridad="https://localhost:62347"
tarifas="https://localhost:62369"
admision="https://localhost:62192"
cookies=$(mktemp)
trap 'rm -f -- "$cookies"' EXIT
```

Los comandos llaman directamente a los perfiles HTTPS de Visual Studio. Usa una versión de cURL compatible con `--ca-native` para verificar TLS con los certificados de Windows. Los `POST`, `PUT` y `DELETE` llevan el `Origin` de la API de destino. Los `POST` y `PUT` envían JSON. Como los tres servicios usan `localhost`, comparten la cookie que emite Seguridad.

> [!NOTE]
> Ejecuta primero el inicio de sesión y deja el cierre para el final. El paso 6 registra una venta real en local. El ejemplo opcional de `PUT` modifica la tarifa y puede cambiar los importes esperados. Si sigues las cifras del ejemplo, modifica la tarifa después de registrar y consultar la venta.

<a id="http-ingresar"></a>

<details>
<summary><strong>1. Iniciar sesión</strong> · <code>POST /api/v1/sesion</code></summary>

Seguridad · `SesionEndpoints` · `SesionService.ingresar()` · Público.

Valida las credenciales y guarda la cookie de sesión en el archivo temporal. El valor de `clave` en el JSON es ilustrativo. El comando pide la contraseña por entrada oculta.

**Entrada**

```json
{
  "usuario": "cuenta-ejemplo",
  "clave": "<contraseña-local>"
}
```

**Respuesta 200 OK**

```json
{
  "usuario": "cuenta-ejemplo",
  "expiraEnUtc": "2026-12-20T19:00:00Z",
  "rol": "Operador",
  "permisos": [
    "envios.leer",
    "ventas.leer",
    "tarifas.leer",
    "envios.registrar",
    "tarifas.editar"
  ]
}
```

**cURL**

```bash
read -r -p "Usuario local: " usuario
read -rs -p "Contraseña: " clave
printf "\n"
printf "%s" "$clave" | node -e 'const clave = require("node:fs").readFileSync(0, "utf8"); process.stdout.write(JSON.stringify({usuario:process.argv[1], clave}))' "$usuario" | \
  curl -sS --ca-native -X POST "$seguridad/api/v1/sesion" \
  -H "Accept: application/json" -c "$cookies" \
  -H "Origin: $seguridad" -H "Content-Type: application/json" --data-binary @-
unset usuario clave
```

</details>

<a id="http-recuperar-sesion"></a>

<details>
<summary><strong>2. Recuperar sesión</strong> · <code>GET /api/v1/sesion</code></summary>

Seguridad · `SesionEndpoints` · `SesionService.recuperar()` · Sesión válida.

Devuelve la identidad, la fecha de vencimiento y los permisos. Angular hace esta consulta cuando la señal local no tiene una sesión vigente.

**Entrada**
Sin cuerpo ni parámetros de consulta.

**Respuesta 200 OK**

```json
{
  "usuario": "cuenta-ejemplo",
  "expiraEnUtc": "2026-12-20T19:00:00Z",
  "rol": "Operador",
  "permisos": [
    "envios.leer",
    "ventas.leer",
    "tarifas.leer",
    "envios.registrar",
    "tarifas.editar"
  ]
}
```

**cURL**

```bash
curl -sS --ca-native -X GET "$seguridad/api/v1/sesion" \
  -H "Accept: application/json" -b "$cookies"
```

</details>

<a id="http-ciudades"></a>

<details>
<summary><strong>3. Listar ciudades</strong> · <code>GET /api/v1/ciudades</code></summary>

Admisión · `CiudadEndpoints` · `AdmisionService.consultarCiudades()` · Sesión válida y permiso `envios.leer`.

En Nuevo envío, el [selector de opciones](posta-admision-mf/src/app/features/nuevo-envio/components/selector-opciones/selector-opciones.component.ts) permite elegir el tipo de documento y las ciudades de origen y destino. Cada [opción](posta-admision-mf/src/app/features/nuevo-envio/components/selector-opciones/models/opcion.model.ts) conserva su valor y el nombre que se muestra. El buscador de ciudades filtra el catálogo local desde la primera letra e ignora mayúsculas y tildes. Al seleccionar una ciudad se conserva su código como texto, incluidos los ceros iniciales.

Si la consulta falla o el catálogo llega vacío, [EstadoVacioComponent](posta-admision-mf/src/app/shared/components/estado-vacio/estado-vacio.component.ts) distingue ambas situaciones y permite volver a consultar sin borrar el envío. Cuando el filtro local no encuentra coincidencias, el selector usa la versión compacta del componente.

**Entrada**
Sin cuerpo ni parámetros de consulta.

**Respuesta 200 OK**

```json
[
  {
    "idCiudad": "11001",
    "nombre": "Bogotá"
  },
  {
    "idCiudad": "05001",
    "nombre": "Medellín"
  }
]
```

**cURL**

```bash
curl -sS --ca-native -X GET "$admision/api/v1/ciudades" \
  -H "Accept: application/json" -b "$cookies"
```

</details>

<a id="http-clientes"></a>

<details>
<summary><strong>Consultar un cliente por documento</strong> · <code>GET /api/v1/clientes</code></summary>

Admisión · `ClienteEndpoints` · `AdmisionService.consultarCliente()` · Sesión válida y permiso `envios.registrar`.

Los parámetros `tipoDocumento` y `documento` son obligatorios. Usa dígitos para `CC` y `NIT`. Para `CE` y `Pasaporte` también se admiten letras. El número se envía como texto para conservar los ceros iniciales.

Desde el tercer carácter, el formulario espera 300 ms después de la última pulsación o consulta al salir del campo o pulsar Intro. La búsqueda requiere una coincidencia exacta. Si el documento tiene uno o dos caracteres válidos, lo consulta cuando el operador sale del campo. Al cambiar el tipo o el número se cancela la consulta anterior.

```bash
curl -sS --ca-native -X GET "$admision/api/v1/clientes?tipoDocumento=CC&documento=1000000001" \
  -H "Accept: application/json" -b "$cookies"
```

**Respuesta 200 OK** cuando el cliente ya figura en un envío

```json
{
  "tipoDocumento": "CC",
  "documento": "1000000001",
  "primerNombre": "Ana",
  "primerApellido": "Díaz",
  "telefono": "3000000001",
  "idCiudad": "11001",
  "nombreCiudad": "Bogotá",
  "direccion": "Calle 10 # 15-20"
}
```

Mientras se busca al remitente o destinatario, solo se pueden editar su tipo y número de documento.

- Con `200`, Posta muestra los datos de la última guía en modo lectura. Si la persona aparece en ambos roles de esa guía, se usan los datos del remitente. **Editar datos** permite corregirlos para el envío actual y conserva las guías anteriores.
- Con `404`, se habilita el formulario para un cliente nuevo. El segundo nombre y el segundo apellido son opcionales.
- Si la consulta falla, el operador puede elegir **Reintentar** o **Ingresar manualmente**.

Volver a este paso o intercambiar remitente y destinatario conserva las correcciones del borrador. La consulta por sí sola no registra al cliente.

</details>

<a id="http-tarifa-vigente"></a>

<details>
<summary><strong>4. Consultar la tarifa</strong> · <code>GET /api/v1/tarifas/vigente</code></summary>

Tarifas · `TarifaEndpoints` · `TarifasService.recargar()` · Sesión válida y permiso `tarifas.leer`.

Devuelve los límites y parámetros de la estimación. Los porcentajes se expresan como fracciones. El extremo superior de cada intervalo está incluido.

**Entrada**
Sin cuerpo ni parámetros de consulta.

**Respuesta 200 OK**

```json
{
  "idTarifa": 1,
  "precioBase": 45000,
  "kilosBase": 5,
  "precioKiloExtra": 2000,
  "volumenMaximo": 1.2,
  "valorMaximo": 1500000,
  "porcentajeIva": 0.19,
  "recargos": [
    {
      "desde": 0,
      "hasta": 100000,
      "tasa": 0.01
    },
    {
      "desde": 100000,
      "hasta": 500000,
      "tasa": 0.015
    },
    {
      "desde": 500000,
      "hasta": 750000,
      "tasa": 0.025
    },
    {
      "desde": 750000,
      "hasta": 1000000,
      "tasa": 0.03
    },
    {
      "desde": 1000000,
      "hasta": 1500000,
      "tasa": 0.04
    }
  ]
}
```

**cURL**

```bash
curl -sS --ca-native -X GET "$tarifas/api/v1/tarifas/vigente" \
  -H "Accept: application/json" -b "$cookies"
```

</details>

<a id="http-actualizar-tarifa"></a>

<details>
<summary><strong>Actualizar la tarifa</strong> · <code>PUT /api/v1/tarifas/vigente</code></summary>

Tarifas · `TarifaEndpoints` · `TarifasService.guardar()` · Sesión válida y permiso `tarifas.editar`.

La consulta y la edición comparten [ENDPOINTS_TARIFAS.vigente](posta-tarifas-mf/src/app/features/tarifas/config/endpoints-tarifas.config.ts) y el modelo [Tarifa](posta-tarifas-mf/src/app/features/tarifas/models/tarifa.model.ts). Cuando el servidor confirma un cambio, [TarifasService](posta-tarifas-mf/src/app/features/tarifas/services/tarifas.service.ts) valida la respuesta y la publica mediante [cambiosTarifa](posta-mf-contrato/src/models/eventos/cambios-tarifa.model.ts).

El [Shell](posta-shell/src/app/core/microfrontends/ciclo-de-vida/utils/cambios-tarifa.util.ts) conecta las pestañas del mismo origen mediante `BroadcastChannel` y cierra el canal al retirar la visita. Solo Tarifas puede publicar. Admisión y Tarifas comprueban la versión recibida y esperan una lectura autorizada de la API antes de aplicarla. Una edición local pendiente conserva sus datos y muestra el conflicto. En el [arranque independiente](posta-tarifas-mf/src/bootstrap.ts), Tarifas consulta y guarda mediante la API sin sincronizar pestañas.

El operador envía el objeto completo del GET con el `idTarifa` que recibió. Los porcentajes viajan como fracciones. Los tramos cubren de cero a `valorMaximo` sin cruces ni vacíos. Se guarda una nueva versión con todos sus recargos en una sola transacción.

El servidor responde `200` con la nueva tarifa y su identificador. Las cotizaciones siguientes usan esa versión. Si otro operador publicó cambios durante la edición, el servidor responde `409`. Recarga la tarifa y revisa los valores antes de enviarlos otra vez. Un `403` indica que la cuenta carece del permiso `tarifas.editar` o que el origen no está permitido.

**Solicitud de ejemplo** para cambiar el precio base. Guarda el objeto en `tarifa.json` y utiliza el identificador del GET vigente.

```json
{
  "idTarifa": 1,
  "precioBase": 50000,
  "kilosBase": 5,
  "precioKiloExtra": 2000,
  "volumenMaximo": 1.2,
  "valorMaximo": 1500000,
  "porcentajeIva": 0.19,
  "recargos": [
    { "desde": 0, "hasta": 100000, "tasa": 0.01 },
    { "desde": 100000, "hasta": 500000, "tasa": 0.015 },
    { "desde": 500000, "hasta": 750000, "tasa": 0.025 },
    { "desde": 750000, "hasta": 1000000, "tasa": 0.03 },
    { "desde": 1000000, "hasta": 1500000, "tasa": 0.04 }
  ]
}
```

**Respuesta 200 OK** con el identificador asignado por el servidor

```json
{
  "idTarifa": 2,
  "precioBase": 50000,
  "kilosBase": 5,
  "precioKiloExtra": 2000,
  "volumenMaximo": 1.2,
  "valorMaximo": 1500000,
  "porcentajeIva": 0.19,
  "recargos": [
    { "desde": 0, "hasta": 100000, "tasa": 0.01 },
    { "desde": 100000, "hasta": 500000, "tasa": 0.015 },
    { "desde": 500000, "hasta": 750000, "tasa": 0.025 },
    { "desde": 750000, "hasta": 1000000, "tasa": 0.03 },
    { "desde": 1000000, "hasta": 1500000, "tasa": 0.04 }
  ]
}
```

```bash
curl -sS --ca-native -X PUT "$tarifas/api/v1/tarifas/vigente" \
  -H "Origin: $tarifas" -H "Content-Type: application/json" \
  -b "$cookies" --data-binary @tarifa.json
```

</details>

<a id="http-cotizacion"></a>

<details>
<summary><strong>5. Cotizar el paquete</strong> · <code>POST /api/v1/envios/cotizacion</code></summary>

Tarifas · `EnvioEndpoints` · `AdmisionService.cotizar()` · Sesión válida y permiso `tarifas.leer`.

En Nuevo envío, [AdmisionService](posta-admision-mf/src/app/features/nuevo-envio/services/admision.service.ts) usa [ENDPOINTS_ADMISION.cotizar](posta-admision-mf/src/app/features/nuevo-envio/config/endpoints-admision.config.ts) para enviar los datos del paquete al microservicio de Tarifas. La respuesta [Cotizacion](posta-admision-mf/src/app/features/nuevo-envio/models/admision-api.model.ts) incluye el desglose del cobro y la tarifa aplicada.

Calcula el desglose sin guardar el envío. Las dimensiones se expresan en metros, el peso en kg y el valor declarado en COP. Angular usa la cookie. La llamada de Admisión a Tarifas usa exclusivamente Bearer.

**Entrada**

```json
{
  "peso": 4,
  "largo": 0.4,
  "ancho": 0.3,
  "alto": 0.2,
  "valorDeclarado": 80000
}
```

**Respuesta 200 OK**

```json
{
  "idTarifa": 1,
  "precioBase": 45000,
  "kilosBase": 5,
  "precioKiloExtra": 2000,
  "volumen": 0.024,
  "flete": 45000,
  "tasaRecargo": 0.01,
  "recargo": 450,
  "subtotal": 45450,
  "porcentajeIva": 0.19,
  "iva": 8635.5,
  "total": 54085.5
}
```

**cURL**

```bash
curl -sS --ca-native -X POST "$tarifas/api/v1/envios/cotizacion" \
  -H "Accept: application/json" -b "$cookies" \
  -H "Origin: $tarifas" -H "Content-Type: application/json" \
  --data-binary '{"peso":4,"largo":0.4,"ancho":0.3,"alto":0.2,"valorDeclarado":80000}'
```

</details>

<a id="http-registrar-envio"></a>

<details>
<summary><strong>6. Confirmar la venta</strong> · <code>POST /api/v1/envios</code></summary>

Admisión · `EnvioEndpoints` · `AdmisionService.registrar()` · Sesión válida y permiso `envios.registrar`.

**Ejecutar este ejemplo registra una venta en la base local y asigna una guía.** Comprueba que `totalAceptado` coincide con la cotización vigente. Si el importe cambió, la API devuelve `409` con el nuevo cobro y solicita otra confirmación.

**Entrada**

```json
{
  "remitente": {
    "tipoDocumento": "CC",
    "documento": "1000000001",
    "primerNombre": "Ana",
    "primerApellido": "Díaz",
    "telefono": "3000000001",
    "idCiudad": "11001",
    "direccion": "Calle 10 # 15-20"
  },
  "destinatario": {
    "tipoDocumento": "CC",
    "documento": "1000000002",
    "primerNombre": "Luis",
    "primerApellido": "Vega",
    "telefono": "3000000002",
    "idCiudad": "05001",
    "direccion": "Carrera 15 # 8-30"
  },
  "paquete": {
    "peso": 4,
    "largo": 0.4,
    "ancho": 0.3,
    "alto": 0.2,
    "valorDeclarado": 80000
  },
  "totalAceptado": 54085.5
}
```

**Respuesta 201 Created**

```json
{
  "numeroGuia": "1000001",
  "fechaCreacion": "2026-12-20T18:00:00Z",
  "remitente": {
    "tipoDocumento": "CC",
    "documento": "1000000001",
    "primerNombre": "Ana",
    "primerApellido": "Díaz",
    "telefono": "3000000001",
    "idCiudad": "11001",
    "direccion": "Calle 10 # 15-20",
    "nombreCiudad": "Bogotá"
  },
  "destinatario": {
    "tipoDocumento": "CC",
    "documento": "1000000002",
    "primerNombre": "Luis",
    "primerApellido": "Vega",
    "telefono": "3000000002",
    "idCiudad": "05001",
    "direccion": "Carrera 15 # 8-30",
    "nombreCiudad": "Medellín"
  },
  "paquete": {
    "peso": 4,
    "largo": 0.4,
    "ancho": 0.3,
    "alto": 0.2,
    "valorDeclarado": 80000
  },
  "cobro": {
    "volumen": 0.024,
    "flete": 45000,
    "tasaRecargo": 0.01,
    "recargo": 450,
    "subtotal": 45450,
    "porcentajeIva": 0.19,
    "iva": 8635.5,
    "total": 54085.5
  }
}
```

**cURL**

```bash
venta=$(curl -sS --ca-native -X POST "$admision/api/v1/envios" \
  -H "Accept: application/json" -b "$cookies" \
  -H "Origin: $admision" -H "Content-Type: application/json" \
  --data-binary @- <<'JSON'
{
  "remitente": {
    "tipoDocumento": "CC",
    "documento": "1000000001",
    "primerNombre": "Ana",
    "primerApellido": "Díaz",
    "telefono": "3000000001",
    "idCiudad": "11001",
    "direccion": "Calle 10 # 15-20"
  },
  "destinatario": {
    "tipoDocumento": "CC",
    "documento": "1000000002",
    "primerNombre": "Luis",
    "primerApellido": "Vega",
    "telefono": "3000000002",
    "idCiudad": "05001",
    "direccion": "Carrera 15 # 8-30"
  },
  "paquete": {
    "peso": 4,
    "largo": 0.4,
    "ancho": 0.3,
    "alto": 0.2,
    "valorDeclarado": 80000
  },
  "totalAceptado": 54085.5
}
JSON
)
printf "%s\n" "$venta"
guia=$(printf "%s" "$venta" | node -e 'const v = JSON.parse(require("node:fs").readFileSync(0,"utf8")); if (!v.numeroGuia) process.exit(1); console.log(v.numeroGuia)')
```

</details>

<a id="http-consultar-envio"></a>

<details>
<summary><strong>7. Recuperar una guía</strong> · <code>GET /api/v1/envios/{numeroGuia}</code></summary>

Admisión · `EnvioEndpoints` · `VentasService.abrirDocumento()` · Sesión válida y permiso `envios.leer`.

Devuelve el detalle histórico para reimprimir los documentos. Usa el número que recibió el paso anterior. Si pruebas este apartado por separado, establece `guia` con una guía existente.

**Entrada**
La API devuelve `numeroGuia` como texto. Angular usa la cadena completa en la ruta, el QR de la factura y el código de barras de la guía. Por ejemplo, `"1000001"` se consulta con `GET /api/v1/envios/1000001`, sin cuerpo.

**Respuesta 200 OK**

```json
{
  "numeroGuia": "1000001",
  "fechaCreacion": "2026-12-20T18:00:00Z",
  "remitente": {
    "tipoDocumento": "CC",
    "documento": "1000000001",
    "primerNombre": "Ana",
    "primerApellido": "Díaz",
    "telefono": "3000000001",
    "idCiudad": "11001",
    "direccion": "Calle 10 # 15-20",
    "nombreCiudad": "Bogotá"
  },
  "destinatario": {
    "tipoDocumento": "CC",
    "documento": "1000000002",
    "primerNombre": "Luis",
    "primerApellido": "Vega",
    "telefono": "3000000002",
    "idCiudad": "05001",
    "direccion": "Carrera 15 # 8-30",
    "nombreCiudad": "Medellín"
  },
  "paquete": {
    "peso": 4,
    "largo": 0.4,
    "ancho": 0.3,
    "alto": 0.2,
    "valorDeclarado": 80000
  },
  "cobro": {
    "volumen": 0.024,
    "flete": 45000,
    "tasaRecargo": 0.01,
    "recargo": 450,
    "subtotal": 45450,
    "porcentajeIva": 0.19,
    "iva": 8635.5,
    "total": 54085.5
  }
}
```

**cURL**

```bash
curl -sS --ca-native -X GET "$admision/api/v1/envios/$guia" \
  -H "Accept: application/json" -b "$cookies"
```

</details>

<a id="http-reporte-ventas"></a>

<details>
<summary><strong>8. Consultar ventas</strong> · <code>GET /api/v1/reportes/ventas</code></summary>

Admisión · `ReporteEndpoints` · `VentasService.consultarPagina()` · Sesión válida y permiso `ventas.leer`.

Lista primero las guías más recientes. La página de Ventas solicita seis registros por vez. Si se omite el tamaño, el backend usa veinte. El filtro se activa desde el tercer dígito, cancela la consulta previa al cambiar el texto y vuelve al listado completo al borrar la búsqueda.

**Entrada**
Para consultar guías que empiecen por 100, envía `?pagina=1&tamano=6&prefijoGuia=100`, sin cuerpo.

**Respuesta 200 OK**

```json
{
  "pagina": 1,
  "tamano": 6,
  "totalRegistros": 1,
  "ventas": [
    {
      "numeroGuia": "1000001",
      "fechaCreacion": "2026-12-20T18:00:00Z",
      "origen": {
        "ciudad": "Bogotá",
        "direccion": "Calle 10 # 15-20"
      },
      "destino": {
        "ciudad": "Medellín",
        "direccion": "Carrera 15 # 8-30"
      },
      "peso": 4,
      "valorDeclarado": 80000
    }
  ]
}
```

**cURL**

```bash
curl -sS --ca-native -X GET "$admision/api/v1/reportes/ventas?pagina=1&tamano=6" \
  -H "Accept: application/json" -b "$cookies"
```

</details>

<a id="http-cerrar-sesion"></a>

<details>
<summary><strong>9. Cerrar sesión</strong> · <code>DELETE /api/v1/sesion</code></summary>

Seguridad · `SesionEndpoints` · `SesionService.cerrar()` · Sesión válida.

Elimina la cookie de este navegador. Al recibir la confirmación, el cliente limpia los datos de la sesión y el borrador.

**Entrada**
Sin cuerpo ni parámetros de consulta.

**Respuesta 204 No Content**
La respuesta `204 No Content` no lleva JSON. El encabezado `Set-Cookie` expira la cookie de sesión.

**cURL**

```bash
curl -sS --ca-native -X DELETE "$seguridad/api/v1/sesion" \
  -H "Accept: application/json" -b "$cookies" -c "$cookies" \
  -H "Origin: $seguridad" -w "\nHTTP %{http_code}\n"
```

</details>

<a id="pruebas"></a>

## 🧪 Pruebas

El [contrato](posta-mf-contrato/docs/pruebas.md) separa las especificaciones de tipos de las pruebas de ejecución. Después de compilar el paquete, `npm --prefix posta-mf-contrato run build:specs` comprueba los tipos sin emitir archivos. `npm --prefix posta-mf-contrato test` añade las pruebas de Node y `npm --prefix posta-mf-contrato run test:cobertura` mide la cobertura del JavaScript compilado.

Cada aplicación mantiene sus `*.spec.ts` junto al archivo que describen. Tras compilar el contrato, puedes compilar los tipos y plantillas de los specs desde la raíz sin ejecutar Vitest.

```bash
npm --prefix posta-shell run build:specs
npm --prefix posta-login-mf run build:specs
npm --prefix posta-admision-mf run build:specs
npm --prefix posta-ventas-mf run build:specs
npm --prefix posta-tarifas-mf run build:specs
```

Las guías de [Shell](posta-shell/docs/verificacion.md), [Login](posta-login-mf/docs/verificacion.md), [Admisión](posta-admision-mf/docs/verificacion.md), [Ventas](posta-ventas-mf/docs/verificacion.md) y [Tarifas](posta-tarifas-mf/docs/verificacion.md) relacionan cada caso con su archivo. Los datos de ejemplo reutilizables se ubican en carpetas `testing` y quedan fuera de la compilación de la aplicación.

### Ejecutar únicamente las pruebas unitarias y medir la cobertura

Con las dependencias instaladas, usa estos comandos desde la raíz del frontend. El primero prepara el contrato y mide su JavaScript ejecutable.

```bash
npm --prefix posta-mf-contrato run test:cobertura
npm --prefix posta-shell run test:cobertura
npm --prefix posta-login-mf run test:cobertura
npm --prefix posta-admision-mf run test:cobertura
npm --prefix posta-ventas-mf run test:cobertura
npm --prefix posta-tarifas-mf run test:cobertura
```

Cada aplicación mide sus archivos TypeScript de `src`, incluidos los puntos de entrada. Los archivos `*.spec.ts` y los auxiliares de `testing` quedan fuera del cálculo. Vitest deja el informe HTML y `coverage-summary.json` en `<proyecto>/coverage/<proyecto>/`. Para la cobertura conjunta de Angular, suma las líneas cubiertas y divídelas entre todas las líneas medibles. El contrato se presenta por separado.

Cada aplicación configura Vitest y jsdom en Angular CLI. Los seis proyectos habilitan tipado estricto y los diagnósticos de variables locales y parámetros sin uso. La compilación comprueba las fuentes y genera los artefactos. La navegación, la impresión y la integración con las API requieren comprobaciones de ejecución independientes.

<a id="despliegue"></a>

## 📦 Despliegue y CI/CD

### Compilación de producción

Tras instalar las dependencias, ejecuta desde la raíz del repositorio.

```bash
node compilar.mjs
```

El script compila el contrato con TypeScript, construye cada aplicación con su propia configuración de Angular y copia los cuatro remotos en `posta-shell/dist/posta-shell/browser/mf-<dominio>`. Los manifiestos y los chunks se publican juntos.

Para iterar sobre una aplicación concreta, por ejemplo Ventas, puedes compilar solo el contrato y esa aplicación. Este procedimiento deja el resultado local en `posta-ventas-mf/dist/posta-ventas-mf/browser`.

```bash
npm --prefix posta-mf-contrato run build
npm --prefix posta-ventas-mf run build
```

### Producción en AWS

Cada push a `main` ejecuta [el flujo de publicación](.github/workflows/produccion.yml). GitHub Actions compara los extremos del push y selecciona los proyectos con cambios de producción. Un cambio en el código del contrato selecciona las cinco aplicaciones. Los cambios limitados a documentación, pruebas, sus datos auxiliares, archivos de la raíz o el flujo de GitHub Actions omiten la publicación. Por ejemplo, un push con pruebas del contrato y código de Ventas solo despliega `mf-ventas`.

Desde **Actions → Desplegar Posta en AWS → Run workflow** se puede volver a publicar una aplicación o todas desde `main`.

Por cada aplicación, GitHub Actions solicita acceso temporal mediante OpenID Connect, guarda el proyecto y el contrato en una versión de un objeto privado de S3 e inicia una ejecución de `posta-frontend` en CodePipeline con esa versión y la variable `Aplicacion`. CodeBuild compila ambos paquetes y publica solo la aplicación elegida. Sube los recursos antes de los manifiestos y de `index.html`. Después invalida las rutas de esa aplicación en CloudFront y compara las entradas públicas con el artefacto compilado.

CloudFront sirve el [portal](https://d3efh9jvu0i9n4.cloudfront.net/ingreso) desde un bucket privado con dos orígenes S3. El backend tiene su propio flujo de publicación.

| Proyecto | Carpeta en S3 | Ruta pública de CloudFront |
|---|---|---|
| `posta-shell` | `shell/` | Comportamiento predeterminado con función de rutas Angular |
| `posta-login-mf` | `mf-login/` | `/mf-login/*` |
| `posta-admision-mf` | `mf-admision/` | `/mf-admision/*` |
| `posta-ventas-mf` | `mf-ventas/` | `/mf-ventas/*` |
| `posta-tarifas-mf` | `mf-tarifas/` | `/mf-tarifas/*` |

El origen del Shell antepone `/shell` a la ruta solicitada. Los cuatro comportamientos de los MF comparten el origen de la raíz del bucket y mantienen la ruta completa. CloudFront dirige `/api/*` al balanceador privado sin caché.

### Vercel y Render

[vercel.json](vercel.json) configura una entrega estática desde la raíz de `posta-frontend` con `node compilar.mjs instalar`, `node compilar.mjs` y el directorio de salida `posta-shell/dist/posta-shell/browser`. Los manifiestos `remoteEntry.json` se revalidan. Las respuestas de las API usan `private, no-store`. La configuración conserva las siguientes rutas.

| Ruta pública | Destino |
|---|---|
| `/api/v1/sesion` | `https://posta-seguridad.onrender.com` |
| `/api/v1/tarifas/vigente` y `/api/v1/envios/cotizacion` | `https://posta-tarifas.onrender.com` |
| `/api/v1/ciudades`, `/api/v1/clientes`, `/api/v1/envios`, `/api/v1/envios/{numeroGuia}` y `/api/v1/reportes/ventas` | `https://posta-admision.onrender.com` |
| `/`, `/ingreso`, `/nuevo-envio`, `/ventas` y `/tarifas` | `index.html` del Shell |
| `/mf-login/`, `/mf-admision/`, `/mf-ventas/` y `/mf-tarifas/` | Salida de cada remoto |

Configura `OrigenPermitido` en las tres API con el origen HTTPS de producción. Una URL de vista previa tiene un origen diferente y puede recibir un 403 al escribir. La configuración de empaquetado no implica que la rama esté publicada.

<a id="referencia"></a>

## 🛠️ Dependencias y librerías

Versiones directas resueltas por los lockfiles.

| Dependencia | Versión | Proyectos | Uso |
|---|---|---|---|
| `@angular-architects/native-federation` | `22.3.2` | Las cinco aplicaciones | Manifiestos y carga de módulos remotos |
| `@angular/build` | `22.3.2` | Las cinco aplicaciones | Empaquetado de la aplicación |
| `@angular/cli` | `22.3.2` | Las cinco aplicaciones | Comandos locales de Angular |
| `@angular/common` | `22.3.4` | Las cinco aplicaciones | HTTP, pipes y formatos regionales |
| `@angular/compiler-cli` | `22.3.4` | Las cinco aplicaciones | Compilación Angular y tipado de plantillas |
| `@angular/compiler` | `22.3.4` | Las cinco aplicaciones | Plantillas Angular |
| `@angular/core` | `22.3.4` | Las cinco aplicaciones | Componentes, señales e inyección |
| `@angular/forms` | `22.3.4` | Login, Admisión, Ventas y Tarifas | Formularios reactivos |
| `@angular/platform-browser` | `22.3.4` | Las cinco aplicaciones | Arranque y montaje Angular |
| `@angular/router` | `22.3.4` | shell | Rutas, navegación y guards del Shell |
| `@lucide/angular` | `1.94.0` | Las cinco aplicaciones | Iconos de Posta |
| `@vitest/coverage-v8` | `5.1.2` | Las cinco aplicaciones | Cobertura configurada |
| `es-module-shims` | `2.8.4` | Las cinco aplicaciones | Mapas de importaciones del navegador |
| `jsdom` | `31.3.0` | Las cinco aplicaciones | DOM de pruebas |
| `posta-mf-contrato` | `1.0.0` | Las cinco aplicaciones | Contrato local de federación |
| `prettier` | `3.10.3` | Las cinco aplicaciones | Formato del código |
| `qrcode-generator` | `2.0.4` | Shell | QR de factura |
| `rxjs` | `7.8.2` | Las cinco aplicaciones | Flujos HTTP y cancelación |
| `tslib` | `2.9.1` | Las cinco aplicaciones | Funciones auxiliares de TypeScript |
| `typescript` | `6.0.3` | Los seis proyectos | Compilador y declaraciones |
| `vitest` | `5.1.2` | Las cinco aplicaciones | Ejecución de pruebas configurada |

## ⚠️ Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| Angular no resuelve `posta-mf-contrato` | Compila el contrato y confirma que cada aplicación se instaló desde su propio lockfile. |
| Falla la carga de un MF | Comprueba que el puerto del [proxy](posta-shell/proxy.conf.mjs) corresponda al proyecto activo. En una publicación usa los chunks y el manifiesto de la misma compilación. |
| El proxy rechaza el certificado | Revisa los perfiles y el certificado HTTPS de .NET. Reinicia el proceso de Angular tras actualizar el certificado. |
| La API devuelve 401 o 403 | Revisa vigencia de sesión, permisos de la cuenta y origen permitido. |
| La consulta de un cliente devuelve 404 | Confirma el documento. Si el cliente es nuevo, completa sus datos en el formulario. |
| Cambió la cotización al vender | Si la respuesta 409 incluye la nueva cotización, revisa el total y confirma el cambio antes de registrar. Comprueba el estado de la venta ante otros conflictos. |
| El paquete recibe un 422 | Revisa los límites de peso, dimensiones y valor declarado. |

<a id="soporte"></a>

## 📞 Contacto y soporte

Para informar un problema usa el [repositorio del frontend](https://github.com/JorgeQ12/posta-frontend). Indica el MF, la ruta, los pasos de reproducción y el estado HTTP. Omite contraseñas, cookies y datos personales. Para errores de las API o de persistencia consulta [posta-backend](https://github.com/JorgeQ12/posta-backend).

[Volver al inicio rápido](#inicio-local) · [Flujos de usuario](#flujos) · [Contrato HTTP](#api)
