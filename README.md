<div align="center">

<img src="public/recursos/logo-posta.svg" width="158" height="40" alt="Posta">

# Posta · Admisión de envíos

**Aplicación web para cotizar paquetes, registrar ventas e imprimir documentos**

[Abrir Posta](https://posta-envios.vercel.app)

`Angular 22` &nbsp; `TypeScript 6` &nbsp; `Signals` &nbsp; `Vitest` &nbsp; `Vercel`

[Inicio rápido](#inicio-local) · [Flujos](#flujos) · [Arquitectura](#arquitectura) · [Configuración](#configuracion) · [API](#api) · [Pruebas](#pruebas) · [Despliegue](#despliegue) · [Referencia](#referencia)

</div>

Posta permite al operador informar el precio de un envío antes de pedir los datos personales. Cuando el cliente acepta el total, el operador registra la venta y obtiene una guía y una factura. Después puede reimprimirlas desde el historial con los datos originales.

| Cliente web | Servicios | Contrato |
|---|---|---|
| [posta-frontend](https://github.com/JorgeQ12/posta-frontend) | [posta-backend](https://github.com/JorgeQ12/posta-backend) | [Seguridad](https://github.com/JorgeQ12/posta-backend/blob/main/DOTNET_Seguridad_MS/DOTNET_Seguridad.Api/wwwroot/openapi.yaml) · [Tarifas](https://github.com/JorgeQ12/posta-backend/blob/main/DOTNET_Tarifas_Envios_MS/DOTNET_Tarifas_Envios.Api/wwwroot/openapi.yaml) · [Admisión](https://github.com/JorgeQ12/posta-backend/blob/main/DOTNET_Admision_Envios_MS/DOTNET_Admision_Envios.Api/wwwroot/openapi.yaml) |

<a id="inicio-local"></a>

## Inicio rápido

Usa **Node.js 24.19.0** y **npm 12.2.2** para ejecutar Angular. Inicia las tres API de **.NET 10** en Visual Studio con sus perfiles HTTPS de desarrollo.

<details>
<summary>Requisitos, herramientas y base de datos</summary>

| Recurso | Uso |
|---|---|
| Node.js | Se usó `24.19.0` en desarrollo. Los paquetes de Angular resueltos en el lockfile declaran `^22.22.3`, `^24.15.0` o `>=26.0.0`. |
| npm | [package.json](package.json) declara `npm@12.2.2`. Los scripts usan Angular CLI instalado en el proyecto. |
| Editor y navegador | [VS Code](.vscode/extensions.json) recomienda Angular Language Service. El perfil de depuración usa Chrome. |
| Servicios locales | [posta-backend](https://github.com/JorgeQ12/posta-backend) incluye las soluciones de Seguridad, Tarifas y Admisión. Para abrirlas necesitas Visual Studio con soporte para .NET 10 y desarrollo web. |
| Persistencia | Las API acceden a PostgreSQL 17 mediante EF Core 10 y Npgsql. Usan `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura`. El navegador solo se comunica con las API. |

</details>

### 1. Levantar las API

Si todavía no tienes el código, clona los dos repositorios.

```bash
git clone https://github.com/JorgeQ12/posta-backend.git
git clone https://github.com/JorgeQ12/posta-frontend.git
```

1. Prepara PostgreSQL y completa manualmente el `appsettings.Local.json` de cada proyecto `.Api` siguiendo el [README del backend](https://github.com/JorgeQ12/posta-backend#readme). Mantén en el servidor las credenciales, las claves JWT y las cadenas de conexión.
2. Comprueba la confianza del [certificado HTTPS de .NET](https://learn.microsoft.com/es-es/dotnet/core/tools/dotnet-dev-certs) con `dotnet dev-certs https --check --trust`. Si hace falta, ejecuta `dotnet dev-certs https --trust` y acepta la solicitud del sistema.
3. Abre las tres soluciones en Visual Studio. En cada una selecciona el proyecto `.Api`, usa el perfil del proyecto y pulsa **F5**. Comprueba que abre el Swagger de cada servicio en las direcciones de la tabla.

### 2. Arrancar el frontend

Desde la carpeta en la que clonaste los repositorios, ejecuta lo siguiente.

```bash
cd posta-frontend
npm ci
npm start
```

| Recurso local | Dirección |
|---|---|
| Aplicación | [https://localhost:4200](https://localhost:4200) |
| Seguridad · sesión | [https://localhost:62347/swagger/index.html](https://localhost:62347/swagger/index.html) |
| Tarifas · tarifa vigente y cotización | [https://localhost:62369/swagger/index.html](https://localhost:62369/swagger/index.html) |
| Admisión · ciudades, clientes, registro, guías y ventas | [https://localhost:62192/swagger/index.html](https://localhost:62192/swagger/index.html) |

En VS Code, el perfil `ng serve` de [.vscode/launch.json](.vscode/launch.json) ejecuta la tarea `npm: start` y abre la aplicación en Chrome.

### 3. Probar el recorrido

En una base local nueva, usa las [cuentas de demostración de Seguridad](https://github.com/JorgeQ12/posta-backend#cuentas-de-demostración-local). Configura estos valores en el archivo privado del backend antes del primer arranque. Son ejemplos públicos para desarrollo.

| Usuario | Contraseña de ejemplo | Recorrido |
|---|---|---|
| `operador` | `PostaLocal!Operador7` | Venta completa y edición de tarifas. |
| `consulta` | `PostaLocal!Consulta7` | Cotización, historial y reimpresión. |

Si la cuenta ya existía, conserva su contraseña anterior. Entra como `operador` y abre **Nuevo envío**.

1. Ingresa el peso en kg y el valor declarado en pesos enteros. Escribe las dimensiones en centímetros o selecciona metros. Revisa el total y continúa.
2. Para cada persona, elige el tipo de documento y escribe el número. Si tiene envíos anteriores, revisa los datos de su última guía. Usa **Editar datos** para corregirlos en este envío. Si es un cliente nuevo, completa sus datos.
3. Confirma el teléfono y la dirección. Si necesitas elegir otra ciudad, abre el selector y busca por nombre. Puedes escribirlo sin tildes.
4. Revisa el remitente, el destinatario y el paquete. Corrige los datos que hagan falta y confirma el importe de la venta.
5. En **Venta confirmada**, selecciona **Imprimir guía** o **Generar factura**. El visor permite cambiar de documento e imprimirlo. La guía incluye el volumen registrado en la venta. Cuando termines, pulsa **Nuevo envío**. Puedes reimprimir ambos documentos desde **Ventas**.

Para descartar un borrador, pulsa **Limpiar datos** y confirma. Las ventas registradas se conservan.

<a id="flujos"></a>

## Flujos de usuario

En los diagramas, cada ruta de la API lleva el prefijo `/api/v1`. El navegador se comunica con un único origen HTTPS. El proxy reenvía cada petición al servicio correspondiente.

### 1. Iniciar y recuperar la sesión

La cuenta `consulta` permite cotizar y reimprimir. La cuenta `operador` permite además buscar clientes por documento, registrar ventas y actualizar las tarifas. Al recargar, Posta recupera la sesión si la cookie sigue vigente y descarta el borrador. Si el usuario cambia o cierra sesión en otra pestaña, Posta limpia los datos del envío y vuelve a Ingreso en las pestañas conectadas mediante `BroadcastChannel`. El canal no transporta credenciales.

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
    P->>T: TarifasService.vigente · GET /tarifas/vigente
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
    participant D as Vista de impresión
    U->>P: Abre Ventas
    P->>A: GET /reportes/ventas con página y tamaño
    A-->>P: 200 · Filas y total de registros
    opt Filtra por los primeros dígitos
        U->>P: Escribe al menos tres dígitos
        P->>A: GET /reportes/ventas con prefijoGuia
        A-->>P: 200 · Ventas coincidentes y total
    end
    U->>P: Solicita guía o factura
    P->>A: GET /envios/{numeroGuia}
    A-->>P: 200 · Datos originales
    P->>D: Entrega el detalle y el tipo de documento
    D-->>U: Vista previa
    U->>D: Imprimir
    D-->>U: Diálogo del navegador en A4
```

[FormatoDocumentoComponent](src/app/shared/components/vista-documento/formato-documento/formato-documento.component.ts) reúne el encabezado, el total, el pie y el aviso de ambos documentos. La [plantilla de la guía](src/app/shared/components/vista-documento/guia/guia.component.html) presenta el número en código de barras Code 39. La [plantilla de la factura](src/app/shared/components/vista-documento/factura/factura.component.html) muestra al remitente como titular y contiene el QR de muestra. El QR se genera localmente con la marca, el número de guía y el total en pesos colombianos, sin datos personales.

<a id="arquitectura"></a>

## Arquitectura

El [enrutador principal](src/app/app.routes.ts) separa Ingreso del [layout](src/app/layout/layout.component.html) de la aplicación. El layout mantiene la barra de navegación superior y carga cada página en el `router-outlet` de `main`. Sus [rutas hijas](src/app/layout/layout.routes.ts) comparten un solo guard de sesión. Cada carpeta de `features` contiene su archivo `*.routes.ts` y una única página en `page/`. Los componentes independientes separan plantilla, estilos y lógica en archivos HTML, CSS y TypeScript.

```mermaid
graph TD
    R["Router"] --> I["Ingreso"]
    R --> L["Layout · Navegación superior y contenido"]
    L --> G["Guard de sesión"]
    G --> N["Nuevo envío"]
    G --> V["Ventas"]
    G --> T["Tarifas"]
    N --> D["Guía y factura"]
    V --> D
    I & N & V & T --> H["HttpClient e interceptores"]
    H --> P["Proxy · /api/v1"]
    P --> S["Seguridad"]
    P --> A["Admisión"]
    P --> C["Tarifas"]
    A -->|Valida el precio| C
    S & A & C --> B[("PostgreSQL")]
```

| Ruta | Página | Función y acceso |
|---|---|---|
| `/ingreso` | [Ingreso](src/app/features/ingreso/page/ingreso.page.ts) | Permite iniciar sesión sin autenticación previa. |
| `/nuevo-envio` | [Nuevo envío](src/app/features/nuevo-envio/page/nuevo-envio.page.ts) | Permite cotizar y completar los datos del envío. Admisión autoriza la venta al confirmarla. |
| `/ventas` | [Ventas](src/app/features/ventas/page/ventas.page.ts) | Con sesión activa abre el historial, la búsqueda por guía y la reimpresión. |
| `/tarifas` | [Tarifas](src/app/features/tarifas/page/tarifas.page.ts) | Permite consultar y editar los valores que se aplicarán al cotizar en Nuevo envío. |

### Editar los precios

En **Tarifas → Editar tarifa**, modifica el flete, los kilos incluidos, el precio por kilo adicional, los topes, el IVA y los tramos de recargo. Escribe `19` para indicar un IVA del 19 %. El último tramo termina en el valor máximo declarado.

En los precios, el punto separa grupos de tres cifras y la coma indica decimales. Por ejemplo, `45.000,25` representa 45 mil pesos y 25 centavos. El valor declarado se ingresa en pesos enteros.

Al guardar, Posta comunica la tarifa vigente a las pestañas del mismo navegador. Con una cotización visible, **Nuevo envío** revisa la tarifa cada cinco segundos para detectar cambios hechos desde otro equipo o directamente en la base. También consulta al recuperar el foco. Admisión recalcula el precio antes de asignar una guía. Las ventas anteriores conservan sus importes.

```mermaid
sequenceDiagram
    participant P as Pantalla de Tarifas
    participant C as TarifasService
    participant T as API de Tarifas
    participant N as Nuevo envío en otra pestaña
    P->>C: vigente()
    C->>T: GET /tarifas/vigente
    T-->>C: 200 · Tarifa e idTarifa
    C-->>P: Valores para editar
    P->>C: guardar(tarifa)
    C->>T: PUT /tarifas/vigente
    alt Se publicó la tarifa
        T-->>C: 200 · Nueva versión
        C->>C: Publica la tarifa localmente en cambios$
        C-->>N: Envía la nueva tarifa mediante BroadcastChannel
        C-->>P: Tarifa guardada
    else Otro operador publicó primero
        T-->>C: 409 · Versión desactualizada
        C-->>P: Revisar la tarifa vigente
    end
```

### Responsabilidades

| Carpeta | Qué contiene |
|---|---|
| [core](src/app/core/) | Gestión de la sesión, guard, indicador de carga e interceptores HTTP. |
| [features](src/app/features/) | Una página por funcionalidad y los componentes, servicios y validadores propios de cada flujo. |
| [layout](src/app/layout/) | Navegación superior, cuenta, salida y contenido de las páginas con sesión. |
| [shared](src/app/shared/) | Modal, visor de documentos, validación de campos, estados vacíos, formatos y modelos comunes. |
| [styles](src/styles/) | Tokens visuales, estilos de base y reglas para imprimir en A4. |

En **Nuevo envío**, la [estimación local](src/app/features/nuevo-envio/utils/cotizacion.utils.ts) usa los parámetros recibidos del backend. El mismo [formulario de persona](src/app/features/nuevo-envio/components/datos-persona/datos-persona.component.ts) captura remitente y destinatario. El [borrador](src/app/features/nuevo-envio/services/borrador-envio.service.ts) mantiene el paso y los campos al navegar a otra página. Nuevo envío y Ventas comparten la [vista de documentos](src/app/shared/components/vista-documento/vista-documento.component.ts).

En **Tarifas**, [FormularioTarifaComponent](src/app/features/tarifas/components/formulario-tarifa/formulario-tarifa.component.ts) muestra los valores vigentes y permite editar los campos y los rangos de recargo en el mismo formulario. [TarifasPage](src/app/features/tarifas/page/tarifas.page.ts) controla el modo de edición y gestiona los conflictos.

**Tarifas** y **Nuevo envío** inyectan [TarifasService](src/app/features/tarifas/services/tarifas.service.ts), registrado con `providedIn: 'root'`. Comparten una instancia por aplicación para consultar la versión vigente con `vigente()` y recibir cambios mediante `cambios$`. La pantalla de Tarifas usa `guardar()` para publicar cada versión. Nuevo envío solicita la cotización mediante `AdmisionService.cotizar()`.

Las confirmaciones de venta, limpieza del formulario y cierre de sesión comparten [ModalService](src/app/shared/components/modal/services/modal.service.ts) y [ModalComponent](src/app/shared/components/modal/modal.component.ts). Cada pantalla define el texto y el icono en su plantilla HTML. El servicio muestra una confirmación a la vez y el componente bloquea los botones mientras responde el servidor. La venta confirmada y el visor de documentos conservan sus propias acciones.

El [interceptor de carga](src/app/core/interceptors/carga.interceptor.ts) registra las solicitudes interactivas en [CargaService](src/app/core/services/carga.service.ts). Mientras haya peticiones pendientes, un indicador centrado sobre un fondo semitransparente bloquea la interacción, incluso durante las búsquedas y cotizaciones automáticas. Al terminar, fallar o cancelarse la última petición, el diálogo se cierra y devuelve el foco al control anterior si sigue disponible. La comprobación periódica de la tarifa transcurre en segundo plano para que el operador pueda seguir escribiendo.

Los fallos de red y los errores de servidor usan el modal compartido.

[ValidacionCampoDirective](src/app/shared/directives/validacion-campo/validacion-campo.directive.ts) se aplica a `[formControl]` y `[formControlName]`. Lee el estado de `NgControl` y coloca [ErrorCampoComponent](src/app/shared/directives/validacion-campo/components/error-campo/error-campo.component.ts) después de `.entrada`. En controles compuestos, el atributo opcional `data-control` identifica el botón que recibe los atributos de accesibilidad. Cada formulario define sus reglas en TypeScript y los mensajes específicos en HTML. El aviso aparece al salir del campo o enviar el formulario, se actualiza al escribir y desaparece al corregir el dato. Si se supera un límite, aparece de inmediato.

[NumeroDirective](src/app/shared/directives/numero/numero.directive.ts) controla la entrada de números según el [tipo de dato](src/app/shared/directives/numero/enums/tipo-numero.enum.ts) de cada campo.

Las carpetas técnicas se crean junto al componente, la directiva o la funcionalidad responsable cuando hay archivos que agrupar. Usan nombres en inglés y en plural, como `models/`, `enums/`, `services/`, `constants/` y `utils/`. Los nombres de negocio van en español y mantienen sufijos como `.page.ts`, `.component.ts` y `.service.ts`. `constants/` reúne valores de negocio y formatos, y `config/` define las rutas de las API. Los errores de [Ingreso](src/app/features/ingreso/enums/error-ingreso.enum.ts), [Ventas](src/app/features/ventas/enums/error-ventas.enum.ts) y [Tarifas](src/app/features/tarifas/enums/error-tarifa.enum.ts) se definen en la carpeta `enums/` de cada funcionalidad.

Cada componente usa los [tokens CSS](src/styles/tokens.css) e importa de `@lucide/angular` solo los iconos que necesita. [iconos.config.ts](src/app/shared/config/iconos.config.ts) centraliza las excepciones y los valores predeterminados de 16 px de tamaño y 2 de grosor de trazo. [app.config.ts](src/app/app.config.ts) aplica estos valores mediante `provideLucideConfig`.

[Ver árbol de archivos y dependencias](#referencia)

<a id="configuracion"></a>

## Configuración

| Archivo o ajuste | Comportamiento |
|---|---|
| [angular.json](angular.json) | `npm start` sirve el perfil `development` por HTTPS en `localhost:4200`. `npm run build` usa `production`. |
| [environment.ts](src/environments/environment.ts) | Desarrollo y producción comparten `apiUrl` con valor `/api/v1`. El proxy local y las reglas de Vercel dirigen cada solicitud al servicio correspondiente. El contenido de este archivo es público. |
| [proxy.conf.mjs](proxy.conf.mjs) | Reenvía las once operaciones de `/api/v1` al puerto HTTPS de cada servicio. Solo adapta `Origin` cuando llega desde `https://localhost:4200`. Conserva las cookies, la ruta y los parámetros de consulta. |
| Certificado local | El agente HTTPS de Node.js consulta el [almacén de confianza del sistema](https://nodejs.org/en/learn/http/enterprise-network-configuration). Si hay varios certificados vigentes para `localhost`, usa el más reciente. Reinicia `npm start` si cambias el certificado. |
| [vercel.json](vercel.json) | Publica la compilación estática y reenvía las rutas de la API a los tres servicios de Render. El proxy de `ng serve` solo se utiliza en desarrollo. |
| Perfil de Visual Studio | En cada API, `OrigenPermitido` debe coincidir con la URL HTTPS de `Properties/launchSettings.json`, sin barra final. Si cambias un puerto actualiza también el proxy de Angular. |
| Conexiones del backend | Configura `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura` en el `appsettings.Local.json` privado de cada API. |

El navegador recibe el JWT mediante la cookie `__Host-sesion` con `HttpOnly`, `Secure`, `SameSite=Strict` y `Path=/`. [SesionService](src/app/core/services/sesion.service.ts) conserva en una señal únicamente el usuario y el vencimiento. El [guard](src/app/core/guards/sesion.guard.ts) comprueba únicamente que la sesión esté activa. Si recargas la página, la recupera desde Seguridad. Cada API autoriza sus operaciones. El [interceptor](src/app/core/interceptors/sesion.interceptor.ts) descarta una sesión vencida ante un `401` de una solicitud protegida de ese usuario.

<a id="api"></a>

## Contrato HTTP

El cliente consume **once operaciones** de las API de Seguridad, Tarifas y Admisión. El backend las expone con Carter y Minimal API. Los enlaces de cada operación conducen al archivo de configuración que usa Angular.

| Método | Ruta | API y módulo Carter | Operación | Autorización | Entrada | Respuesta |
|---|---|---|---|---|---|---|
| `POST` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Iniciar sesión](src/app/core/config/sesion.endpoints.ts) | Público | Usuario y clave | `200 · Sesion` |
| `GET` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Recuperar sesión](src/app/core/config/sesion.endpoints.ts) | Sesión válida | Sin cuerpo | `200 · Sesion` |
| `GET` | `/api/v1/ciudades` | Admisión · `CiudadEndpoints` | [Listar ciudades](src/app/features/nuevo-envio/config/admision.endpoints.ts) | envios.leer | Sin cuerpo | `200 · Ciudad[]` |
| `GET` | `/api/v1/clientes` | Admisión · `ClienteEndpoints` | [Consultar cliente](src/app/features/nuevo-envio/config/admision.endpoints.ts) | envios.registrar | Tipo y número de documento | `200 · PersonaRegistrada` o `404` |
| `GET` | `/api/v1/tarifas/vigente` | Tarifas · `TarifaEndpoints` | [Consultar la tarifa](src/app/features/tarifas/config/tarifas.endpoints.ts) | tarifas.leer | Sin cuerpo | `200 · Tarifa` |
| `PUT` | `/api/v1/tarifas/vigente` | Tarifas · `TarifaEndpoints` | [Actualizar tarifa](src/app/features/tarifas/config/tarifas.endpoints.ts) | tarifas.editar | Tarifa con su versión | `200 · Tarifa` |
| `POST` | `/api/v1/envios/cotizacion` | Tarifas · `EnvioEndpoints` | [Cotizar el paquete](src/app/features/nuevo-envio/config/admision.endpoints.ts) | tarifas.leer | Paquete | `200 · Cotizacion` |
| `POST` | `/api/v1/envios` | Admisión · `EnvioEndpoints` | [Confirmar la venta](src/app/features/nuevo-envio/config/admision.endpoints.ts) | envios.registrar | Personas, paquete y total | `201 · Envio` |
| `GET` | `/api/v1/envios/{numeroGuia}` | Admisión · `EnvioEndpoints` | [Recuperar una guía](src/app/features/ventas/config/ventas.endpoints.ts) | envios.leer | Guía en la ruta (`string`) | `200 · Envio` |
| `GET` | `/api/v1/reportes/ventas` | Admisión · `ReporteEndpoints` | [Consultar ventas](src/app/features/ventas/config/ventas.endpoints.ts) | ventas.leer | Página, tamaño y prefijo de guía opcional | `200 · PaginaVentas` |
| `DELETE` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Cerrar sesión](src/app/core/config/sesion.endpoints.ts) | Sesión válida | Sin cuerpo | `204 · Sin cuerpo` |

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

<details>
<summary><strong>1. Iniciar sesión</strong> · <code>POST /api/v1/sesion</code></summary>

Seguridad · `SesionEndpoints` · `SesionService.iniciar()` · Público.

Valida las credenciales y guarda la cookie de sesión en el archivo temporal. El valor de `clave` en el JSON es ilustrativo. El comando pide la contraseña por entrada oculta.

**Entrada**

```json
{
  "usuario": "operador",
  "clave": "contraseña de ejemplo"
}
```

**Respuesta 200 OK**

```json
{
  "usuario": "operador",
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
read -rs -p "Contraseña de operador: " clave
printf "\n"
printf "%s" "$clave" | node -e 'const clave = require("node:fs").readFileSync(0, "utf8"); process.stdout.write(JSON.stringify({usuario:"operador", clave}))' | \
  curl -sS --ca-native -X POST "$seguridad/api/v1/sesion" \
  -H "Accept: application/json" -c "$cookies" \
  -H "Origin: $seguridad" -H "Content-Type: application/json" --data-binary @-
unset clave
```

</details>

<details>
<summary><strong>2. Recuperar sesión</strong> · <code>GET /api/v1/sesion</code></summary>

Seguridad · `SesionEndpoints` · `SesionService.recuperar()` · Sesión válida.

Devuelve la identidad, la fecha de vencimiento y los permisos. Angular hace esta consulta cuando la señal local no tiene una sesión vigente.

**Entrada**
Sin cuerpo ni parámetros de consulta.

**Respuesta 200 OK**

```json
{
  "usuario": "operador",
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

<details>
<summary><strong>3. Listar ciudades</strong> · <code>GET /api/v1/ciudades</code></summary>

Admisión · `CiudadEndpoints` · `AdmisionService.consultarCiudades()` · Sesión válida y permiso `envios.leer`.

En Nuevo envío, el [selector de opciones](src/app/features/nuevo-envio/components/selector-opciones/selector-opciones.component.ts) permite elegir el tipo de documento y las ciudades de origen y destino. Cada [opción](src/app/features/nuevo-envio/components/selector-opciones/models/opcion.model.ts) conserva su valor y el nombre que se muestra. El buscador de ciudades filtra el catálogo local desde la primera letra e ignora mayúsculas y tildes. Al seleccionar una ciudad se conserva su código como texto, incluidos los ceros iniciales.

[EstadoVacioComponent](src/app/shared/components/estado-vacio/estado-vacio.component.ts) presenta la ilustración, el título y el mensaje. La pantalla proporciona la acción. En Ventas se puede iniciar un envío si todavía no hay ventas o quitar el filtro si la búsqueda no devuelve guías. En Nuevo envío se puede volver a consultar un catálogo de ciudades vacío. Dentro del selector se usa una versión compacta con el mensaje de búsqueda. Los errores de consulta se muestran por separado.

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

<details>
<summary><strong>4. Consultar la tarifa</strong> · <code>GET /api/v1/tarifas/vigente</code></summary>

Tarifas · `TarifaEndpoints` · `TarifasService.vigente()` · Sesión válida y permiso `tarifas.leer`.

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

<details>
<summary><strong>Actualizar la tarifa</strong> · <code>PUT /api/v1/tarifas/vigente</code></summary>

Tarifas · `TarifaEndpoints` · `TarifasService.guardar()` · Sesión válida y permiso `tarifas.editar`.

La consulta y la edición comparten [ENDPOINTS_TARIFAS.vigente](src/app/features/tarifas/config/tarifas.endpoints.ts) y el modelo [Tarifa](src/app/features/tarifas/models/tarifa.model.ts). Cuando el servidor confirma el cambio, `TarifasService` publica la nueva versión en `cambios$` y la comunica a las demás pestañas del mismo origen.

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

<details>
<summary><strong>5. Cotizar el paquete</strong> · <code>POST /api/v1/envios/cotizacion</code></summary>

Tarifas · `EnvioEndpoints` · `AdmisionService.cotizar()` · Sesión válida y permiso `tarifas.leer`.

En Nuevo envío, [AdmisionService](src/app/features/nuevo-envio/services/admision.service.ts) usa [ENDPOINTS_ADMISION.cotizar](src/app/features/nuevo-envio/config/admision.endpoints.ts) para enviar los datos del paquete al microservicio de Tarifas. La respuesta [Cotizacion](src/app/features/nuevo-envio/models/cotizacion.model.ts) incluye el desglose del cobro y la tarifa aplicada.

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

<details>
<summary><strong>7. Recuperar una guía</strong> · <code>GET /api/v1/envios/{numeroGuia}</code></summary>

Admisión · `EnvioEndpoints` · `VentasService.consultarEnvio()` · Sesión válida y permiso `envios.leer`.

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

<details>
<summary><strong>8. Consultar ventas</strong> · <code>GET /api/v1/reportes/ventas</code></summary>

Admisión · `ReporteEndpoints` · `VentasService.consultar()` · Sesión válida y permiso `ventas.leer`.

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

## Pruebas

```bash
npm test -- --watch=false
```

Angular ejecuta las pruebas con Vitest y jsdom. Las peticiones HTTP se simulan en las pruebas, así que puedes ejecutarlas con las API apagadas. Para repetirlas al guardar cambios, usa `npm test`.

Para medir la cobertura de todo el TypeScript de `src/`, incluidos los archivos sin ejecutar y excluidos los propios `.spec.ts`, ejecuta el siguiente comando.

```bash
npm test -- --watch=false --coverage --coverage-include="src/**/*.ts" --coverage-exclude="src/**/*.spec.ts" --coverage-reporters=text-summary --coverage-reporters=html --coverage-reporters=json-summary --coverage-reporters=cobertura
```

La terminal muestra el porcentaje de líneas, ramas, funciones y sentencias ejecutadas. Abre `coverage/posta-frontend/index.html` para revisar cada archivo. La misma carpeta contiene `coverage-summary.json` y `cobertura-coverage.xml` para automatizar el seguimiento.

<details>
<summary>Ver qué se prueba en cada flujo</summary>

| Archivo | Qué comprueba |
|---|---|
| [Ingreso y navegación](src/app/app.component.spec.ts) | Validación de credenciales, doble envío del formulario, acceso con sesión activa y reintento al cerrar sesión. |
| [Sesión y solicitudes HTTP](src/app/core/interceptors/sesion.interceptor.spec.ts) | Vencimiento, cambios entre pestañas, respuestas tardías, indicador de carga y avisos de conexión. |
| [Nuevo envío](src/app/features/nuevo-envio/page/nuevo-envio.page.spec.ts) | Búsqueda y edición de clientes, selección de ciudades por teclado, borrador, cambios de tarifa y confirmación de la venta sin duplicados. |
| [Cotización](src/app/features/nuevo-envio/utils/cotizacion.utils.spec.ts) | Precios para 4, 8 y 15 kg, fracciones de kilo, cambio de rango, topes y estimación con medidas incompletas. |
| [Paquete](src/app/features/nuevo-envio/validators/paquete.validator.spec.ts) | Conversión de centímetros a metros y medidas positivas. |
| [Personas](src/app/features/nuevo-envio/validators/persona.validator.spec.ts) | Número de documento, ceros iniciales, letras acentuadas y direcciones. |
| [Importes y medidas](src/app/shared/directives/numero/numero.directive.spec.ts) | Separadores de miles, decimales, pegado de valores y mensajes al corregir un campo. |
| [Tarifas](src/app/features/tarifas/page/tarifas.page.spec.ts) | Edición de precios e IVA, división y unión de rangos, límites inválidos, conflictos de versión y errores de acceso. |
| [Ventas](src/app/features/ventas/page/ventas.page.spec.ts) | Paginación, filtros por prefijo, cancelación de búsquedas y conservación de todos los dígitos al consultar e imprimir. |
| [QR](src/app/shared/components/vista-documento/factura/utils/codigo-qr.utils.spec.ts) | Estabilidad del código al reimprimir y cambios al modificar la guía o el importe. |

</details>

Para comprobar la impresión, abre una venta, genera la guía y la factura y revisa cada vista previa en A4. Al escanear la factura deben coincidir el número de guía y el total.

<a id="despliegue"></a>

## Despliegue

### Compilación de producción

```bash
npm run build
```

[Angular CLI](angular.json) genera los archivos estáticos con nombres versionados en `dist/posta-frontend/browser/`. Para recompilar con el perfil de desarrollo al guardar, usa `npm run watch`.

| Presupuesto de compilación | Advertencia | Error |
|---|---:|---:|
| Carga inicial | 500 kB | 1 MB |
| CSS de cada componente | 4 kB | 8 kB |

### Vercel y Render

El proyecto `posta` en Vercel publica [posta-envios.vercel.app](https://posta-envios.vercel.app). Para replicar el despliegue, importa el repositorio con `main` como rama de producción, la raíz del repositorio y Node.js 24.x. [vercel.json](vercel.json) selecciona el perfil estático **Other**, instala con `npm ci`, ejecuta `npm run build` y publica `dist/posta-frontend/browser`. Conserva esos ajustes al importar.

Angular llama a `/api/v1` en el mismo dominio HTTPS. Las [reescrituras de Vercel](https://vercel.com/docs/routing/rewrites) conservan la ruta y los parámetros de consulta. Los destinos son fijos y solo el número de guía admite un segmento variable de dígitos.

| Ruta pública | Destino |
|---|---|
| `/api/v1/sesion` | `https://posta-seguridad.onrender.com` |
| `/api/v1/tarifas/vigente` y `/api/v1/envios/cotizacion` | `https://posta-tarifas.onrender.com` |
| `/api/v1/ciudades`, `/api/v1/clientes`, `/api/v1/envios`, `/api/v1/envios/{numeroGuia}` y `/api/v1/reportes/ventas` | `https://posta-admision.onrender.com` |
| `/`, `/ingreso`, `/nuevo-envio`, `/ventas` y `/tarifas` | `index.html` |

En las tres API de [posta-backend](https://github.com/JorgeQ12/posta-backend) configura `OrigenPermitido` con el origen HTTPS estable de producción, sin barra final. Los dominios de vista previa tienen otro origen y las API pueden rechazar sus escrituras con `403`. Las reglas dejan intactos `Origin` y la cookie `__Host-sesion`, desactivan la caché de la API y mantienen fuera del frontend las claves JWT y las credenciales de PostgreSQL.

Tras desplegar, abre `/ventas` directamente, inicia sesión y recarga. Verifica que `GET /api/v1/sesion` devuelve `200` con la sesión y `401` después de cerrarla. Comprueba una cotización y la paginación de ventas desde el mismo dominio.

<a id="referencia"></a>

## Referencia

<details>
<summary><strong>Estructura de directorios</strong></summary>

El árbol incluye las fuentes, los recursos y la configuración del repositorio. Los archivos generados por la instalación, la compilación y las pruebas se excluyen conforme a [.gitignore](.gitignore).

```text
posta-frontend/
├── .vscode/
│   ├── extensions.json
│   ├── launch.json
│   └── tasks.json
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
│   │   ├── config/
│   │   │   └── rutas.config.ts
│   │   ├── core/
│   │   │   ├── config/
│   │   │   │   ├── http.config.ts
│   │   │   │   └── sesion.endpoints.ts
│   │   │   ├── guards/
│   │   │   │   └── sesion.guard.ts
│   │   │   ├── interceptors/
│   │   │   │   ├── carga.interceptor.ts
│   │   │   │   ├── errores.interceptor.ts
│   │   │   │   ├── sesion.interceptor.spec.ts
│   │   │   │   └── sesion.interceptor.ts
│   │   │   ├── models/
│   │   │   │   └── sesion.model.ts
│   │   │   └── services/
│   │   │       ├── carga.service.ts
│   │   │       └── sesion.service.ts
│   │   ├── features/
│   │   │   ├── ingreso/
│   │   │   │   ├── components/
│   │   │   │   │   └── formulario-ingreso/
│   │   │   │   │       ├── formulario-ingreso.component.css
│   │   │   │   │       ├── formulario-ingreso.component.html
│   │   │   │   │       └── formulario-ingreso.component.ts
│   │   │   │   ├── enums/
│   │   │   │   │   └── error-ingreso.enum.ts
│   │   │   │   ├── page/
│   │   │   │   │   ├── ingreso.page.css
│   │   │   │   │   ├── ingreso.page.html
│   │   │   │   │   └── ingreso.page.ts
│   │   │   │   └── ingreso.routes.ts
│   │   │   ├── nuevo-envio/
│   │   │   │   ├── components/
│   │   │   │   │   ├── datos-paquete/
│   │   │   │   │   │   ├── datos-paquete.component.css
│   │   │   │   │   │   ├── datos-paquete.component.html
│   │   │   │   │   │   └── datos-paquete.component.ts
│   │   │   │   │   ├── datos-persona/
│   │   │   │   │   │   ├── enums/
│   │   │   │   │   │   │   └── estado-cliente.enum.ts
│   │   │   │   │   │   ├── datos-persona.component.css
│   │   │   │   │   │   ├── datos-persona.component.html
│   │   │   │   │   │   └── datos-persona.component.ts
│   │   │   │   │   ├── desglose-cobro/
│   │   │   │   │   │   ├── desglose-cobro.component.css
│   │   │   │   │   │   ├── desglose-cobro.component.html
│   │   │   │   │   │   └── desglose-cobro.component.ts
│   │   │   │   │   ├── revision-envio/
│   │   │   │   │   │   ├── revision-envio.component.css
│   │   │   │   │   │   ├── revision-envio.component.html
│   │   │   │   │   │   └── revision-envio.component.ts
│   │   │   │   │   ├── selector-opciones/
│   │   │   │   │   │   ├── models/
│   │   │   │   │   │   │   └── opcion.model.ts
│   │   │   │   │   │   ├── selector-opciones.component.css
│   │   │   │   │   │   ├── selector-opciones.component.html
│   │   │   │   │   │   └── selector-opciones.component.ts
│   │   │   │   │   └── venta-confirmada/
│   │   │   │   │       ├── venta-confirmada.component.css
│   │   │   │   │       ├── venta-confirmada.component.html
│   │   │   │   │       └── venta-confirmada.component.ts
│   │   │   │   ├── config/
│   │   │   │   │   └── admision.endpoints.ts
│   │   │   │   ├── constants/
│   │   │   │   │   └── nuevo-envio.constants.ts
│   │   │   │   ├── models/
│   │   │   │   │   ├── cotizacion.model.ts
│   │   │   │   │   └── registro-envio.model.ts
│   │   │   │   ├── page/
│   │   │   │   │   ├── nuevo-envio.page.css
│   │   │   │   │   ├── nuevo-envio.page.html
│   │   │   │   │   ├── nuevo-envio.page.spec.ts
│   │   │   │   │   └── nuevo-envio.page.ts
│   │   │   │   ├── services/
│   │   │   │   │   ├── admision.service.ts
│   │   │   │   │   └── borrador-envio.service.ts
│   │   │   │   ├── utils/
│   │   │   │   │   ├── cotizacion.utils.spec.ts
│   │   │   │   │   └── cotizacion.utils.ts
│   │   │   │   ├── validators/
│   │   │   │   │   ├── paquete.validator.spec.ts
│   │   │   │   │   ├── paquete.validator.ts
│   │   │   │   │   ├── persona.validator.spec.ts
│   │   │   │   │   └── persona.validator.ts
│   │   │   │   └── nuevo-envio.routes.ts
│   │   │   ├── tarifas/
│   │   │   │   ├── components/
│   │   │   │   │   └── formulario-tarifa/
│   │   │   │   │       ├── formulario-tarifa.component.css
│   │   │   │   │       ├── formulario-tarifa.component.html
│   │   │   │   │       └── formulario-tarifa.component.ts
│   │   │   │   ├── config/
│   │   │   │   │   └── tarifas.endpoints.ts
│   │   │   │   ├── enums/
│   │   │   │   │   └── error-tarifa.enum.ts
│   │   │   │   ├── models/
│   │   │   │   │   └── tarifa.model.ts
│   │   │   │   ├── page/
│   │   │   │   │   ├── tarifas.page.css
│   │   │   │   │   ├── tarifas.page.html
│   │   │   │   │   ├── tarifas.page.spec.ts
│   │   │   │   │   └── tarifas.page.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── tarifas.service.ts
│   │   │   │   └── tarifas.routes.ts
│   │   │   └── ventas/
│   │   │       ├── components/
│   │   │       │   └── listado-ventas/
│   │   │       │       ├── listado-ventas.component.css
│   │   │       │       ├── listado-ventas.component.html
│   │   │       │       └── listado-ventas.component.ts
│   │   │       ├── config/
│   │   │       │   └── ventas.endpoints.ts
│   │   │       ├── constants/
│   │   │       │   └── ventas.constants.ts
│   │   │       ├── enums/
│   │   │       │   └── error-ventas.enum.ts
│   │   │       ├── models/
│   │   │       │   └── venta.model.ts
│   │   │       ├── page/
│   │   │       │   ├── ventas.page.css
│   │   │       │   ├── ventas.page.html
│   │   │       │   ├── ventas.page.spec.ts
│   │   │       │   └── ventas.page.ts
│   │   │       ├── services/
│   │   │       │   └── ventas.service.ts
│   │   │       └── ventas.routes.ts
│   │   ├── layout/
│   │   │   ├── components/
│   │   │   │   └── barra-navegacion/
│   │   │   │       ├── barra-navegacion.component.css
│   │   │   │       ├── barra-navegacion.component.html
│   │   │   │       └── barra-navegacion.component.ts
│   │   │   ├── layout.component.css
│   │   │   ├── layout.component.html
│   │   │   ├── layout.component.ts
│   │   │   └── layout.routes.ts
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── estado-vacio/
│   │   │   │   │   ├── estado-vacio.component.css
│   │   │   │   │   ├── estado-vacio.component.html
│   │   │   │   │   └── estado-vacio.component.ts
│   │   │   │   ├── modal/
│   │   │   │   │   ├── enums/
│   │   │   │   │   │   └── error-modal.enum.ts
│   │   │   │   │   ├── models/
│   │   │   │   │   │   └── contenido-modal.model.ts
│   │   │   │   │   ├── services/
│   │   │   │   │   │   └── modal.service.ts
│   │   │   │   │   ├── modal.component.css
│   │   │   │   │   ├── modal.component.html
│   │   │   │   │   └── modal.component.ts
│   │   │   │   └── vista-documento/
│   │   │   │       ├── constants/
│   │   │   │       │   └── vista-documento.constants.ts
│   │   │   │       ├── enums/
│   │   │   │       │   └── tipo-documento-venta.enum.ts
│   │   │   │       ├── factura/
│   │   │   │       │   ├── utils/
│   │   │   │       │   │   ├── codigo-qr.utils.spec.ts
│   │   │   │       │   │   └── codigo-qr.utils.ts
│   │   │   │       │   ├── factura.component.css
│   │   │   │       │   ├── factura.component.html
│   │   │   │       │   └── factura.component.ts
│   │   │   │       ├── formato-documento/
│   │   │   │       │   ├── formato-documento.component.css
│   │   │   │       │   ├── formato-documento.component.html
│   │   │   │       │   └── formato-documento.component.ts
│   │   │   │       ├── guia/
│   │   │   │       │   ├── utils/
│   │   │   │       │   │   └── codigo-barras.utils.ts
│   │   │   │       │   ├── guia.component.css
│   │   │   │       │   ├── guia.component.html
│   │   │   │       │   └── guia.component.ts
│   │   │   │       ├── vista-documento.component.css
│   │   │   │       ├── vista-documento.component.html
│   │   │   │       └── vista-documento.component.ts
│   │   │   ├── config/
│   │   │   │   └── iconos.config.ts
│   │   │   ├── constants/
│   │   │   │   ├── documentos.constants.ts
│   │   │   │   └── formato.constants.ts
│   │   │   ├── directives/
│   │   │   │   ├── numero/
│   │   │   │   │   ├── enums/
│   │   │   │   │   │   └── tipo-numero.enum.ts
│   │   │   │   │   ├── numero.directive.spec.ts
│   │   │   │   │   └── numero.directive.ts
│   │   │   │   └── validacion-campo/
│   │   │   │       ├── components/
│   │   │   │       │   └── error-campo/
│   │   │   │       │       ├── error-campo.component.css
│   │   │   │       │       ├── error-campo.component.html
│   │   │   │       │       └── error-campo.component.ts
│   │   │   │       ├── enums/
│   │   │   │       │   └── error-campo.enum.ts
│   │   │   │       ├── models/
│   │   │   │       │   └── aviso-campo.model.ts
│   │   │   │       └── validacion-campo.directive.ts
│   │   │   ├── models/
│   │   │   │   └── detalle-envio.model.ts
│   │   │   └── pipes/
│   │   │       └── nombre-completo.pipe.ts
│   │   ├── app.component.css
│   │   ├── app.component.html
│   │   ├── app.component.spec.ts
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── environments/
│   │   └── environment.ts
│   ├── styles/
│   │   ├── base.css
│   │   ├── impresion.css
│   │   └── tokens.css
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── testing/
│   └── dialogo.ts
├── .editorconfig
├── .gitignore
├── .prettierrc
├── angular.json
├── package-lock.json
├── package.json
├── proxy.conf.mjs
├── README.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.spec.json
└── vercel.json
```

</details>

<details>
<summary><strong>Dependencias y librerías</strong> · 10 de aplicación y 8 de desarrollo y pruebas</summary>

Las versiones corresponden a las 18 dependencias directas de [package.json](package.json) resueltas en [package-lock.json](package-lock.json). El archivo de bloqueo también registra sus dependencias transitivas.

| Paquete | Versión instalada por `npm ci` | Uso | Propósito |
|---|---|---|---|
| `@angular/common` | `22.3.4` | Aplicación | Cliente HTTP, formatos de moneda, fechas, números y configuración regional. |
| `@angular/compiler` | `22.3.4` | Aplicación | Compilación de las plantillas de Angular. |
| `@angular/core` | `22.3.4` | Aplicación | Componentes, inyección de dependencias, señales y ciclo de vida. |
| `@angular/forms` | `22.3.4` | Aplicación | Formularios reactivos y validadores de captura. |
| `@angular/platform-browser` | `22.3.4` | Aplicación | Inicio de la aplicación en el navegador. |
| `@angular/router` | `22.3.4` | Aplicación | Navegación, carga por funcionalidad y protección de rutas. |
| `@lucide/angular` | `1.94.0` | Aplicación | Iconos individuales de navegación y acciones. |
| `qrcode-generator` | `2.0.4` | Aplicación | Matriz del QR de demostración que se dibuja en la factura. |
| `rxjs` | `7.8.2` | Aplicación | Flujos de peticiones HTTP, cancelación y tratamiento de errores. |
| `tslib` | `2.9.1` | Aplicación | Funciones auxiliares que utiliza el código compilado de TypeScript. |
| `@angular/build` | `22.3.2` | Desarrollo | Compilación de la aplicación, servidor de desarrollo y ejecución de pruebas. |
| `@angular/cli` | `22.3.2` | Desarrollo | Comandos locales de generación, desarrollo, pruebas y compilación. |
| `@angular/compiler-cli` | `22.3.4` | Desarrollo | Compilación de Angular y comprobación de tipos de las plantillas. |
| `@vitest/coverage-v8` | `5.1.2` | Pruebas | Medición de cobertura con V8 y generación de informes. |
| `jsdom` | `31.3.0` | Pruebas | Entorno DOM de las pruebas sin navegador. |
| `prettier` | `3.10.3` | Desarrollo | Formato de código y plantillas según [.prettierrc](.prettierrc). |
| `typescript` | `6.0.3` | Desarrollo | Comprobación de tipos y compilación a JavaScript. |
| `vitest` | `5.1.2` | Pruebas | Pruebas, aserciones y ejecución de casos parametrizados. |

Las fuentes Archivo e Instrument Sans se sirven desde [public/recursos](public/recursos/), junto con las licencias de [Archivo](public/recursos/fontsource-variable-archivo-LICENCIA.txt) e [Instrument Sans](public/recursos/fontsource-variable-instrument-sans-LICENCIA.txt).

</details>

### Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| `npm ci` rechaza la versión del entorno | Compara `node --version` y `npm --version` con los requisitos de este proyecto. Vuelve a ejecutar `npm ci` con una versión compatible. |
| La página abre pero falla la conexión a la API | Revisa el [Swagger de cada servicio](#inicio-local) y sus puertos. Comprueba el certificado con `dotnet dev-certs https --check --trust` y reinicia `npm start` después de confiar en él. |
| El inicio de sesión devuelve `401` | Usa las credenciales del entorno local de Seguridad. Si ocurrió al navegar, vuelve a iniciar sesión. |
| Una solicitud devuelve `403` | Revisa los permisos del usuario y el origen HTTPS exacto, incluido el puerto. En desarrollo entra por `https://localhost:4200`. |
| La consulta del cliente devuelve `404` | Revisa el tipo y número de documento. Si es su primer envío, completa los datos manualmente. |
| La búsqueda de guía devuelve `404` | Comprueba el número asignado a la venta en el entorno actual. |
| Llega un `409` al vender | Si incluye `cotizacion`, revisa el importe actualizado con el cliente. Si se trata de un conflicto entre registros, comprueba el estado de la venta antes de reintentar. |
| El paquete recibe un `422` | Corrige el volumen o el valor declarado con los límites publicados en Tarifas. |
| Tarifas no responde y llega un `503` al registrar | Comprueba la disponibilidad del servicio y vuelve a intentar la confirmación cuando se recupere. |

### Contacto y soporte

Para informar un problema del frontend, usa el [repositorio de posta-frontend](https://github.com/JorgeQ12/posta-frontend). Incluye la ruta de la página, el perfil, los pasos para reproducir el problema y el estado HTTP si corresponde. Omite contraseñas, cookies y datos personales. Para errores del contrato o de persistencia, consulta [posta-backend](https://github.com/JorgeQ12/posta-backend).

[Volver al inicio rápido](#inicio-local) · [Flujos de usuario](#flujos) · [Contrato HTTP](#api)
