# Angular_Admision_Envios

**Posta · Admisión de envíos** · Angular 22 · TypeScript · Aplicación web

[Inicio rápido](#inicio-local) · [API y ejemplos](#api) · [Pruebas](#pruebas) · [Backend](https://github.com/JorgeQ12/posta-backend) · [Contrato OpenAPI](https://github.com/JorgeQ12/posta-backend/blob/main/Entorno/openapi.yaml)

## 📝 Descripción

Posta permite cotizar un paquete antes de pedir los datos del remitente y del destinatario. Al confirmar la venta, el operador obtiene una guía de transporte y una factura a nombre del remitente. Desde Ventas puede recuperar los documentos con las direcciones y los importes originales.

## 🏗️ Arquitectura del sistema

El proyecto `admision-envios` es una aplicación Angular de una sola página. [El enrutador](src/app/app.routes.ts) carga cada funcionalidad bajo demanda con `loadChildren`. Cada carpeta de `features` contiene su propio archivo `*.routes.ts` y una única página en `page/`. Los componentes son independientes y mantienen separados TypeScript, HTML y CSS.

| Ruta | Página | Función y acceso |
|---|---|---|
| `/ingreso` | [Ingreso](src/app/features/ingreso/page/ingreso.page.ts) | Permite iniciar sesión sin autenticación previa. |
| `/nuevo-envio` | [Nuevo envío](src/app/features/nuevo-envio/page/nuevo-envio.page.ts) | Con `tarifas.leer` se puede cotizar. Para capturar las personas y confirmar la venta se necesita `envios.registrar`. |
| `/ventas` | [Ventas](src/app/features/ventas/page/ventas.page.ts) | Requiere `ventas.leer`. La búsqueda por guía y la reimpresión utilizan `envios.leer`. |
| `/tarifas` | [Tarifas](src/app/features/tarifas/page/tarifas.page.ts) | Requiere `tarifas.leer`. Muestra los valores vigentes y permite probar un paquete. |

### 🔷 Diagrama de componentes y flujo

```mermaid
graph TD
    Cliente["Navegador"] --> Router["Router y guard de sesión"]
    Router --> Ingreso["Ingreso"]
    Router --> Nuevo["Nuevo envío"]
    Router --> Ventas["Ventas"]
    Router --> Precios["Tarifas"]
    Nuevo --> Estimacion["Formulario reactivo y cálculo local"]
    Nuevo --> Impresion["Vista de guía y factura"]
    Ventas --> Impresion
    Ingreso --> Http["HttpClient e interceptores"]
    Nuevo --> Http
    Ventas --> Http
    Precios --> Http
    Http --> Proxy["Mismo origen HTTPS · /api/v1"]
    Proxy --> Seguridad["Seguridad · sesión"]
    Proxy --> Admision["Admisión · ciudades, envíos y ventas"]
    Proxy --> Tarifas["Tarifas · configuración y cotización"]
    Admision -->|Recalcula antes de registrar| Tarifas
    Seguridad --> BD[("PostgreSQL · admision_envios")]
    Admision --> BD
    Tarifas --> BD
```

**Cómo se registra una venta**

1. La página obtiene la tarifa vigente. La [estimación local](src/app/shared/utils/cotizacion.utils.ts) usa el peso, el valor declarado y los parámetros recibidos. Las medidas permiten validar el volumen. Cuando el paquete está completo, la API de Tarifas confirma el importe.
2. El operador registra remitente y destinatario con dos instancias del mismo [formulario de persona](src/app/features/nuevo-envio/components/datos-persona/datos-persona.component.ts). El [borrador](src/app/features/nuevo-envio/services/borrador-envio.service.ts) mantiene el paso activo y los campos en memoria al cambiar de pantalla.
3. Al confirmar, Admisión recibe `totalAceptado` y vuelve a consultar Tarifas. Si el precio cambió, la aplicación conserva los datos y pide aceptar el nuevo total. Una respuesta `201` abre la confirmación y permite imprimir.
4. La [vista de documentos](src/app/shared/components/vista-documento/vista-documento.component.ts) se comparte con Ventas. La guía tiene un código de barras Code 39. El QR de la factura de muestra contiene la marca, el número de guía y el total en COP. Se genera en el navegador y omite los datos personales.

**Organización del código**

- `core/` agrupa sesión, permisos, guard e interceptores. `shared/` contiene la navegación, los documentos, los modelos compartidos, el cálculo y el servicio de tarifas.
- `features/` agrupa la lógica de cada pantalla. Las carpetas técnicas usan nombres en inglés. Los archivos de negocio se nombran en español, en minúsculas y con guiones. Conservan el sufijo de responsabilidad, por ejemplo `ventas.page.ts` o `admision.service.ts`.
- `constants/` reúne textos, formatos, permisos y valores de cada funcionalidad. `config/` define las rutas y los endpoints correspondientes. Los componentes consumen los [tokens CSS](src/styles/tokens.css) y los iconos individuales de `@lucide/angular`.

### 📁 Estructura de directorios

<details>
<summary>Ver el árbol completo de fuentes, recursos y configuración</summary>

Los archivos generados durante la instalación, la compilación y las pruebas se excluyen conforme a [.gitignore](.gitignore).

```text
Angular_Admision_Envios/
├── .vscode/
│   ├── extensions.json
│   ├── launch.json
│   └── tasks.json
├── public/
│   └── recursos/
│       ├── archivo-latin-wght-normal.woff2
│       ├── fontsource-variable-archivo-LICENCIA.txt
│       ├── fontsource-variable-instrument-sans-LICENCIA.txt
│       ├── instrument-sans-latin-wght-normal.woff2
│       ├── posta.svg
│       ├── relieve.svg
│       └── ruta.svg
├── src/
│   ├── app/
│   │   ├── config/
│   │   │   └── rutas.config.ts
│   │   ├── core/
│   │   │   ├── config/
│   │   │   │   └── sesion.endpoints.ts
│   │   │   ├── constants/
│   │   │   │   ├── permisos.constants.ts
│   │   │   │   └── sesion.constants.ts
│   │   │   ├── guards/
│   │   │   │   └── sesion.guard.ts
│   │   │   ├── interceptors/
│   │   │   │   ├── errores.interceptor.ts
│   │   │   │   └── sesion.interceptor.ts
│   │   │   ├── models/
│   │   │   │   └── sesion.model.ts
│   │   │   └── services/
│   │   │       ├── avisos.service.ts
│   │   │       └── sesion.service.ts
│   │   ├── features/
│   │   │   ├── ingreso/
│   │   │   │   ├── components/
│   │   │   │   │   └── formulario-ingreso/
│   │   │   │   │       ├── formulario-ingreso.component.css
│   │   │   │   │       ├── formulario-ingreso.component.html
│   │   │   │   │       └── formulario-ingreso.component.ts
│   │   │   │   ├── constants/
│   │   │   │   │   └── ingreso.constants.ts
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
│   │   │   │   │   └── venta-confirmada/
│   │   │   │   │       ├── venta-confirmada.component.css
│   │   │   │   │       ├── venta-confirmada.component.html
│   │   │   │   │       └── venta-confirmada.component.ts
│   │   │   │   ├── config/
│   │   │   │   │   └── admision.endpoints.ts
│   │   │   │   ├── constants/
│   │   │   │   │   └── nuevo-envio.constants.ts
│   │   │   │   ├── models/
│   │   │   │   │   └── registro-envio.model.ts
│   │   │   │   ├── page/
│   │   │   │   │   ├── nuevo-envio.page.css
│   │   │   │   │   ├── nuevo-envio.page.html
│   │   │   │   │   └── nuevo-envio.page.ts
│   │   │   │   ├── services/
│   │   │   │   │   ├── admision.service.ts
│   │   │   │   │   └── borrador-envio.service.ts
│   │   │   │   ├── validators/
│   │   │   │   │   ├── paquete.validator.spec.ts
│   │   │   │   │   ├── paquete.validator.ts
│   │   │   │   │   ├── persona.validator.spec.ts
│   │   │   │   │   └── persona.validator.ts
│   │   │   │   └── nuevo-envio.routes.ts
│   │   │   ├── tarifas/
│   │   │   │   ├── components/
│   │   │   │   │   └── detalle-tarifa/
│   │   │   │   │       ├── detalle-tarifa.component.css
│   │   │   │   │       ├── detalle-tarifa.component.html
│   │   │   │   │       └── detalle-tarifa.component.ts
│   │   │   │   ├── constants/
│   │   │   │   │   └── tarifas.constants.ts
│   │   │   │   ├── page/
│   │   │   │   │   ├── tarifas.page.css
│   │   │   │   │   ├── tarifas.page.html
│   │   │   │   │   └── tarifas.page.ts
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
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── factura/
│   │   │   │   │   ├── codigo-qr.utils.spec.ts
│   │   │   │   │   ├── codigo-qr.utils.ts
│   │   │   │   │   ├── factura.component.css
│   │   │   │   │   ├── factura.component.html
│   │   │   │   │   └── factura.component.ts
│   │   │   │   ├── guia/
│   │   │   │   │   ├── codigo-barras.utils.ts
│   │   │   │   │   ├── guia.component.css
│   │   │   │   │   ├── guia.component.html
│   │   │   │   │   └── guia.component.ts
│   │   │   │   ├── marca/
│   │   │   │   │   ├── marca.component.css
│   │   │   │   │   ├── marca.component.html
│   │   │   │   │   └── marca.component.ts
│   │   │   │   ├── navegacion/
│   │   │   │   │   ├── navegacion.component.css
│   │   │   │   │   ├── navegacion.component.html
│   │   │   │   │   └── navegacion.component.ts
│   │   │   │   └── vista-documento/
│   │   │   │       ├── vista-documento.component.css
│   │   │   │       ├── vista-documento.component.html
│   │   │   │       └── vista-documento.component.ts
│   │   │   ├── config/
│   │   │   │   └── tarifas.endpoints.ts
│   │   │   ├── constants/
│   │   │   │   ├── documentos.constants.ts
│   │   │   │   ├── formato.constants.ts
│   │   │   │   ├── impresion.constants.ts
│   │   │   │   └── navegacion.constants.ts
│   │   │   ├── models/
│   │   │   │   ├── detalle-envio.model.ts
│   │   │   │   └── tarifa.model.ts
│   │   │   ├── services/
│   │   │   │   └── tarifas.service.ts
│   │   │   └── utils/
│   │   │       ├── cotizacion.utils.spec.ts
│   │   │       └── cotizacion.utils.ts
│   │   ├── app.component.css
│   │   ├── app.component.html
│   │   ├── app.component.spec.ts
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── environments/
│   │   ├── environment.development.ts
│   │   └── environment.ts
│   ├── styles/
│   │   ├── base.css
│   │   ├── impresion.css
│   │   └── tokens.css
│   ├── index.html
│   ├── main.ts
│   └── styles.css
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

## ⚙️ Requisitos previos y bases de datos

| Recurso | Uso |
|---|---|
| Node.js | Se usó `24.19.0` en desarrollo. Los paquetes de Angular resueltos en el lockfile declaran `^22.22.3`, `^24.15.0` o `>=26.0.0`. |
| npm | [package.json](package.json) declara `npm@12.2.2`. Los scripts usan Angular CLI instalado en el proyecto. |
| Editor y navegador | [VS Code](.vscode/extensions.json) recomienda Angular Language Service. El perfil de depuración usa Chrome. |
| Servicios locales | [posta-backend](https://github.com/JorgeQ12/posta-backend) aporta tres API de .NET 10 y el entorno Docker Compose. Se necesitan para completar el flujo de venta. |
| Persistencia | Las API acceden a PostgreSQL 17 mediante EF Core 10 y Npgsql. Usan `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura`. El navegador solo se comunica con las API. |

La sesión pública y el borrador residen en memoria. Una recarga recupera la sesión desde Seguridad y descarta el borrador. La reimpresión consulta el envío guardado en el servidor.

<a id="inicio-local"></a>

## 🚀 Inicio rápido y despliegue local

Clona ambos repositorios bajo el mismo directorio para que el proxy local encuentre el certificado público del backend.

```bash
git clone https://github.com/JorgeQ12/posta-backend.git
git clone https://github.com/JorgeQ12/Angular_Admision_Envios.git
cd Angular_Admision_Envios
npm ci
```

En otra terminal, desde la carpeta de [posta-backend](https://github.com/JorgeQ12/posta-backend#readme), inicia Docker Compose y espera a que abra [Swagger local](https://localhost:7443/swagger/index.html). Arranca Angular después de que el backend genere el certificado local.

```bash
docker compose up -d --build
```

Desde la carpeta del frontend inicia Angular.

```bash
npm start
```

Abre [Posta en desarrollo](https://localhost:4200). En VS Code, el perfil `ng serve` de [.vscode/launch.json](.vscode/launch.json) ejecuta la tarea `npm: start` y abre esa dirección en Chrome.

- Con la cuenta `consulta` puedes cotizar y consultar las ventas. Con `operador` también puedes confirmar un envío. El README del backend explica cómo obtener las contraseñas locales.
- Para recorrer la aplicación, entra a **Tarifas**, pulsa **Probar**, revisa el paquete y completa los datos de las dos personas. En la revisión, comprueba el importe antes de confirmar. En **Ventas** busca la guía creada y vuelve a abrir la factura.

## 🔐 Configuración, secretos y cadenas de conexión

| Archivo o ajuste | Comportamiento |
|---|---|
| [angular.json](angular.json) | `npm start` sirve el perfil `development` por HTTPS en `localhost:4200`. `npm run build` usa `production`. |
| [environment.ts](src/environments/environment.ts) y [environment.development.ts](src/environments/environment.development.ts) | `apiUrl` vale `/api/v1` en ambos entornos. El perfil de desarrollo sustituye el archivo de producción y establece `production: false`. Todo el contenido de los dos archivos es público. |
| [proxy.conf.mjs](proxy.conf.mjs) | Reenvía `/api/**` desde `https://localhost:4200` a `https://localhost:7443`, verifica el certificado del destino y adapta el encabezado `Origin` del servidor local de Angular. |
| `POSTA_CA` | Variable opcional del proceso de desarrollo. El proxy usa el primer certificado disponible entre esa ruta, `../.local/ca.crt` y `../posta-backend/.local/ca.crt`. Tras cambiarla, reinicia `npm start`. |
| [vercel.json](vercel.json) | Publica la compilación estática y reenvía las rutas de la API a los tres servicios de Render. El proxy de `ng serve` solo se utiliza en desarrollo. |
| Docker Compose del backend | La entrada HTTPS usa `127.0.0.1:7443` hacia el puerto `443` del proxy. PostgreSQL se publica en `127.0.0.1:5449` hacia el puerto `5432` del contenedor. |
| Conexiones del backend | Las claves `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura` corresponden a `ConnectionStrings__Lectura` y `ConnectionStrings__Escritura` en Compose. Las credenciales de `admision_envios` pertenecen a los servicios. |

Si el certificado se encuentra en otra carpeta, define `POSTA_CA` con su ruta antes de iniciar Angular. En PowerShell puedes usar una ruta relativa.

```powershell
$env:POSTA_CA = '../posta-backend/.local/ca.crt'
npm start
```

El navegador recibe el JWT mediante la cookie `__Host-sesion` con `HttpOnly`, `Secure`, `SameSite=Strict` y `Path=/`. [SesionService](src/app/core/services/sesion.service.ts) conserva en una señal el usuario, el vencimiento, el rol y los permisos. El [guard](src/app/core/guards/sesion.guard.ts) recupera la sesión al recargar. El [interceptor](src/app/core/interceptors/sesion.interceptor.ts) descarta una sesión vencida ante un `401` de una solicitud protegida de ese usuario.

<a id="api"></a>

## 📡 Endpoints y servicios consumidos

Este frontend consume nueve operaciones. El backend las registra mediante módulos Carter de Minimal API. Los enlaces de la tabla apuntan a los archivos de configuración de Angular.

### 📊 Tabla general de endpoints

| Método | Ruta | API y módulo Carter | Operación | Autorización | Entrada | Respuesta |
|---|---|---|---|---|---|---|
| `POST` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Iniciar sesión](src/app/core/config/sesion.endpoints.ts) | Público | Usuario y clave | `200 · Sesion` |
| `GET` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Recuperar sesión](src/app/core/config/sesion.endpoints.ts) | Sesión válida | Sin cuerpo | `200 · Sesion` |
| `GET` | `/api/v1/ciudades` | Admisión · `CiudadEndpoints` | [Listar ciudades](src/app/features/nuevo-envio/config/admision.endpoints.ts) | envios.leer | Sin cuerpo | `200 · Ciudad[]` |
| `GET` | `/api/v1/tarifas/vigente` | Tarifas · `TarifaEndpoints` | [Consultar la tarifa](src/app/shared/config/tarifas.endpoints.ts) | tarifas.leer | Sin cuerpo | `200 · Tarifa` |
| `POST` | `/api/v1/envios/cotizacion` | Tarifas · `EnvioEndpoints` | [Cotizar el paquete](src/app/shared/config/tarifas.endpoints.ts) | tarifas.leer | Paquete | `200 · Cotizacion` |
| `POST` | `/api/v1/envios` | Admisión · `EnvioEndpoints` | [Confirmar la venta](src/app/features/nuevo-envio/config/admision.endpoints.ts) | envios.registrar | Personas, paquete y total | `201 · Envio` |
| `GET` | `/api/v1/envios/{numeroGuia}` | Admisión · `EnvioEndpoints` | [Recuperar una guía](src/app/features/ventas/config/ventas.endpoints.ts) | envios.leer | Número en la ruta | `200 · Envio` |
| `GET` | `/api/v1/reportes/ventas` | Admisión · `ReporteEndpoints` | [Consultar ventas](src/app/features/ventas/config/ventas.endpoints.ts) | ventas.leer | Página y tamaño | `200 · PaginaVentas` |
| `DELETE` | `/api/v1/sesion` | Seguridad · `SesionEndpoints` | [Cerrar sesión](src/app/core/config/sesion.endpoints.ts) | Sesión válida | Sin cuerpo | `204 · Sin cuerpo` |

### 📑 Detalle de endpoints con cURL, solicitudes y respuestas

Los ejemplos siguen el orden de una venta en el entorno local. Usa Bash o Git Bash en la carpeta del frontend y mantén la misma terminal hasta cerrar la sesión. El primer comando guarda la cookie en un archivo temporal. Las fechas, los números de guía y las tarifas de las respuestas son ejemplos del contrato.

```bash
origen="https://localhost:7443"
ca="${POSTA_CA:-../posta-backend/.local/ca.crt}"
if [ ! -f "$ca" ]; then ca="../.local/ca.crt"; fi
cookies=$(mktemp)
trap 'rm -f -- "$cookies"' EXIT
```

Los `POST` y `DELETE` del cliente requieren un `Origin` igual al origen HTTPS que autorizan las API. Los `POST` envían JSON. Las operaciones protegidas usan la cookie emitida al iniciar sesión. Los comandos llaman directamente a Docker y mantienen la verificación TLS con el certificado local.

#### 1. Iniciar sesión · `POST /api/v1/sesion`

Seguridad · `SesionEndpoints` · `SesionService.iniciar()` · Público.

Valida las credenciales y guarda la cookie de sesión en el archivo temporal. El valor de `clave` en el JSON es ilustrativo. El comando pide la contraseña sin escribirla en el historial.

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
    "envios.registrar"
  ]
}
```

**cURL**

```bash
read -rs -p "Contraseña de operador: " clave
printf "\n"
printf "%s" "$clave" | node -e 'const clave = require("node:fs").readFileSync(0, "utf8"); process.stdout.write(JSON.stringify({usuario:"operador", clave}))' | \
  curl -sS --cacert "$ca" -X POST "$origen/api/v1/sesion" \
  -H "Accept: application/json" -c "$cookies" \
  -H "Origin: $origen" -H "Content-Type: application/json" --data-binary @-
unset clave
```

#### 2. Recuperar sesión · `GET /api/v1/sesion`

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
    "envios.registrar"
  ]
}
```

**cURL**

```bash
curl -sS --cacert "$ca" -X GET "$origen/api/v1/sesion" \
  -H "Accept: application/json" -b "$cookies"
```

#### 3. Listar ciudades · `GET /api/v1/ciudades`

Admisión · `CiudadEndpoints` · `AdmisionService.consultarCiudades()` · Sesión válida y permiso `envios.leer`.

Alimenta los selectores de origen y destino. Se muestran dos elementos del catálogo. Los códigos se conservan como texto para mantener los ceros iniciales.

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
curl -sS --cacert "$ca" -X GET "$origen/api/v1/ciudades" \
  -H "Accept: application/json" -b "$cookies"
```

#### 4. Consultar la tarifa · `GET /api/v1/tarifas/vigente`

Tarifas · `TarifaEndpoints` · `TarifasService.vigente()` · Sesión válida y permiso `tarifas.leer`.

Devuelve los límites y parámetros de la estimación. Los porcentajes se expresan como fracciones. El extremo superior de cada intervalo está incluido.

**Entrada**
Sin cuerpo ni parámetros de consulta.

**Respuesta 200 OK**

```json
{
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
curl -sS --cacert "$ca" -X GET "$origen/api/v1/tarifas/vigente" \
  -H "Accept: application/json" -b "$cookies"
```

#### 5. Cotizar el paquete · `POST /api/v1/envios/cotizacion`

Tarifas · `EnvioEndpoints` · `TarifasService.cotizar()` · Sesión válida y permiso `tarifas.leer`.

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
curl -sS --cacert "$ca" -X POST "$origen/api/v1/envios/cotizacion" \
  -H "Accept: application/json" -b "$cookies" \
  -H "Origin: $origen" -H "Content-Type: application/json" \
  --data-binary '{"peso":4,"largo":0.4,"ancho":0.3,"alto":0.2,"valorDeclarado":80000}'
```

#### 6. Confirmar la venta · `POST /api/v1/envios`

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
  "numeroGuia": 1000001,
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
venta=$(curl -sS --cacert "$ca" -X POST "$origen/api/v1/envios" \
  -H "Accept: application/json" -b "$cookies" \
  -H "Origin: $origen" -H "Content-Type: application/json" \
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

#### 7. Recuperar una guía · `GET /api/v1/envios/{numeroGuia}`

Admisión · `EnvioEndpoints` · `VentasService.consultarEnvio()` · Sesión válida y permiso `envios.leer`.

Devuelve el detalle histórico para reimprimir los documentos. Usa el número que recibió el paso anterior. Si pruebas este apartado por separado, establece `guia` con una guía existente.

**Entrada**
Parámetro de ruta de ejemplo `numeroGuia=1000001`. La petición va sin cuerpo.

**Respuesta 200 OK**

```json
{
  "numeroGuia": 1000001,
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
curl -sS --cacert "$ca" -X GET "$origen/api/v1/envios/$guia" \
  -H "Accept: application/json" -b "$cookies"
```

#### 8. Consultar ventas · `GET /api/v1/reportes/ventas`

Admisión · `ReporteEndpoints` · `VentasService.consultar()` · Sesión válida y permiso `ventas.leer`.

Lista primero las guías más recientes. La página de Ventas solicita seis registros por vez. Si se omite el tamaño, el backend usa veinte.

**Entrada**
Consulta de ejemplo `?pagina=1&tamano=6`, sin cuerpo.

**Respuesta 200 OK**

```json
{
  "pagina": 1,
  "tamano": 6,
  "totalRegistros": 1,
  "ventas": [
    {
      "numeroGuia": 1000001,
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
curl -sS --cacert "$ca" -X GET "$origen/api/v1/reportes/ventas?pagina=1&tamano=6" \
  -H "Accept: application/json" -b "$cookies"
```

#### 9. Cerrar sesión · `DELETE /api/v1/sesion`

Seguridad · `SesionEndpoints` · `SesionService.cerrar()` · Sesión válida.

Elimina la cookie de este navegador. Al recibir la confirmación, el cliente limpia los datos de la sesión y el borrador.

**Entrada**
Sin cuerpo ni parámetros de consulta.

**Respuesta 204 No Content**
La respuesta `204 No Content` no lleva JSON. El encabezado `Set-Cookie` expira la cookie de sesión.

**cURL**

```bash
curl -sS --cacert "$ca" -X DELETE "$origen/api/v1/sesion" \
  -H "Accept: application/json" -b "$cookies" -c "$cookies" \
  -H "Origin: $origen" -w "\nHTTP %{http_code}\n"
```

<a id="pruebas"></a>

## 🧪 Pruebas

El comando de ejecución única usa el constructor `@angular/build:unit-test`, Vitest y jsdom. El comando `npm test` conserva el modo de desarrollo del runner.

```bash
npm test -- --watch=false
```

| Archivo | Qué comprueba |
|---|---|
| [Navegación](src/app/app.component.spec.ts) | Redirección a Ingreso cuando se intenta abrir Ventas sin una sesión válida. |
| [Cotización](src/app/shared/utils/cotizacion.utils.spec.ts) | Precios para 4, 8 y 15 kg, fracciones de kilo, cambio de rango, topes y estimación con medidas incompletas. |
| [Paquete](src/app/features/nuevo-envio/validators/paquete.validator.spec.ts) | Conversión de centímetros a metros y medidas positivas. |
| [Personas](src/app/features/nuevo-envio/validators/persona.validator.spec.ts) | Número de documento, ceros iniciales, letras acentuadas y direcciones. |
| [Ventas](src/app/features/ventas/page/ventas.page.spec.ts) | Paginación, búsqueda histórica y rechazo de números de guía inválidos antes de llamar al servidor. |
| [QR](src/app/shared/components/factura/codigo-qr.utils.spec.ts) | Estabilidad del código al reimprimir y cambios al modificar la guía o el importe. |

El manifiesto incluye el script `test`. La cobertura automática queda fuera de la configuración actual. Para comprobar la impresión, abre una venta en el navegador, genera ambos documentos y revisa la vista previa A4. Al escanear la factura deben coincidir el número de guía y el total.

## 📦 Despliegue y CI/CD

```bash
npm run build
```

La compilación de producción genera los archivos de `dist/admision-envios/browser/` con hash en los nombres. El presupuesto inicial advierte a partir de 500 kB y falla por encima de 1 MB. Cada hoja de estilos de componente tiene umbrales de 4 kB y 8 kB. Para recompilar con el perfil de desarrollo al guardar, usa `npm run watch`.

### Vercel y Render

Importa el repositorio en Vercel con `main` como rama de producción, la raíz del repositorio y Node.js 24.x. [vercel.json](vercel.json) selecciona el perfil estático **Other**, instala con `npm ci`, ejecuta `npm run build` y publica `dist/admision-envios/browser`. Conserva esos ajustes al importar.

Angular llama a `/api/v1` en el mismo dominio HTTPS. Las [reescrituras de Vercel](https://vercel.com/docs/routing/rewrites) conservan la ruta y los parámetros de consulta. Los destinos son fijos y solo el número de guía admite un segmento variable de dígitos.

| Ruta pública | Destino |
|---|---|
| `/api/v1/sesion` | `https://posta-seguridad.onrender.com` |
| `/api/v1/tarifas/vigente` y `/api/v1/envios/cotizacion` | `https://posta-tarifas.onrender.com` |
| `/api/v1/ciudades`, `/api/v1/envios`, `/api/v1/envios/{numeroGuia}` y `/api/v1/reportes/ventas` | `https://posta-admision.onrender.com` |
| `/`, `/ingreso`, `/nuevo-envio`, `/ventas` y `/tarifas` | `index.html` |

En las tres API de [posta-backend](https://github.com/JorgeQ12/posta-backend) configura `OrigenPermitido` con el origen HTTPS estable de producción, sin barra final. Los dominios de vista previa tienen otro origen y las API pueden rechazar sus escrituras con `403`. Las reglas dejan intactos `Origin` y la cookie `__Host-sesion`, desactivan la caché de la API y mantienen fuera del frontend las claves JWT y las credenciales de PostgreSQL.

Tras desplegar, abre `/ventas` directamente, inicia sesión y recarga. Verifica que `GET /api/v1/sesion` devuelve `200` con la sesión y `401` después de cerrarla. Comprueba una cotización y la paginación de ventas desde el mismo dominio.

## 🛠️ Dependencias y librerías

Las versiones corresponden a las 17 dependencias directas de [package.json](package.json) resueltas en [package-lock.json](package-lock.json). El archivo de bloqueo también registra sus dependencias transitivas.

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
| `jsdom` | `31.3.0` | Pruebas | Entorno DOM de las pruebas sin navegador. |
| `prettier` | `3.10.3` | Desarrollo | Formato de código y plantillas según [.prettierrc](.prettierrc). |
| `typescript` | `6.0.3` | Desarrollo | Comprobación de tipos y compilación a JavaScript. |
| `vitest` | `5.1.2` | Pruebas | Pruebas, aserciones y ejecución de casos parametrizados. |

Las fuentes Archivo e Instrument Sans se sirven desde [public/recursos](public/recursos/), junto con las licencias de [Archivo](public/recursos/fontsource-variable-archivo-LICENCIA.txt) e [Instrument Sans](public/recursos/fontsource-variable-instrument-sans-LICENCIA.txt).

## ⚠️ Solución de problemas frecuentes

| Síntoma | Qué revisar |
|---|---|
| `npm ci` rechaza la versión del entorno | Compara `node --version` y `npm --version` con los requisitos de este proyecto. Vuelve a ejecutar `npm ci` con una versión compatible. |
| La página abre pero falla la conexión a la API | Comprueba [Swagger](https://localhost:7443/swagger/index.html) y el certificado del backend. Verifica la ruta `POSTA_CA` y reinicia `npm start`. |
| El inicio de sesión devuelve `401` | Usa las credenciales del entorno local de Seguridad. Si ocurrió al navegar, vuelve a iniciar sesión. |
| Una solicitud devuelve `403` | Revisa los permisos del usuario y el origen HTTPS exacto, incluido el puerto. En desarrollo entra por `https://localhost:4200`. |
| La búsqueda devuelve `404` | Comprueba el número asignado a la venta en el entorno actual. Los valores de ejemplo pueden variar. |
| El precio cambia antes de confirmar y llega un `409` | Revisa el importe actualizado con el cliente antes de confirmar otra vez. |
| El paquete recibe un `422` | Corrige el volumen o el valor declarado con los límites publicados en Tarifas. |
| Tarifas no responde y llega un `503` al registrar | Comprueba la disponibilidad del servicio y vuelve a intentar la confirmación cuando se recupere. |

## 📞 Contacto y soporte

Para informar un problema del frontend, usa el [repositorio de Angular_Admision_Envios](https://github.com/JorgeQ12/Angular_Admision_Envios). Incluye la ruta de la página, el perfil, los pasos para reproducir el problema y el estado HTTP si corresponde. Omite contraseñas, cookies y datos personales. Para errores del contrato o de persistencia, consulta [posta-backend](https://github.com/JorgeQ12/posta-backend).
