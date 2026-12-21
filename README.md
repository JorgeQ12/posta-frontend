<div align="center">

<img src="public/recursos/posta.svg" width="54" height="54" alt="Logotipo de Posta">

# Posta · Admisión de envíos

**Aplicación web para cotizar paquetes, registrar ventas e imprimir documentos**

`Angular 22` &nbsp; `TypeScript 6` &nbsp; `Signals` &nbsp; `Vitest` &nbsp; `Vercel`

[Inicio rápido](#inicio-local) · [Flujos](#flujos) · [Arquitectura](#arquitectura) · [Configuración](#configuracion) · [API](#api) · [Pruebas](#pruebas) · [Despliegue](#despliegue) · [Referencia](#referencia)

</div>

Posta permite al operador informar el precio de un envío antes de pedir los datos personales. Cuando el cliente acepta el total, el operador registra la venta y obtiene una guía y una factura. Después puede reimprimirlas desde el historial con los datos originales.

| Cliente web | Servicios | Contrato |
|---|---|---|
| [Angular_Admision_Envios](https://github.com/JorgeQ12/Angular_Admision_Envios) | [posta-backend](https://github.com/JorgeQ12/posta-backend) | [OpenAPI conjunto](https://github.com/JorgeQ12/posta-backend/blob/main/Entorno/openapi.yaml) |

<a id="inicio-local"></a>

## Inicio rápido

Usa **Node.js 24.19.0**, **npm 12.2.2** y **Docker Compose** para reproducir el entorno de desarrollo. Los comandos de Angular usan el CLI del proyecto.

<details>
<summary>Requisitos, herramientas y base de datos</summary>

| Recurso | Uso |
|---|---|
| Node.js | Se usó `24.19.0` en desarrollo. Los paquetes de Angular resueltos en el lockfile declaran `^22.22.3`, `^24.15.0` o `>=26.0.0`. |
| npm | [package.json](package.json) declara `npm@12.2.2`. Los scripts usan Angular CLI instalado en el proyecto. |
| Editor y navegador | [VS Code](.vscode/extensions.json) recomienda Angular Language Service. El perfil de depuración usa Chrome. |
| Servicios locales | [posta-backend](https://github.com/JorgeQ12/posta-backend) aporta tres API de .NET 10 y el entorno Docker Compose. Se necesitan para completar el flujo de venta. |
| Persistencia | Las API acceden a PostgreSQL 17 mediante EF Core 10 y Npgsql. Usan `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura`. El navegador solo se comunica con las API. |

</details>

### 1. Levantar las API

Clona los dos repositorios en la misma carpeta. Desde `posta-backend`, un solo comando prepara e inicia el entorno local.

```bash
git clone https://github.com/JorgeQ12/posta-backend.git
git clone https://github.com/JorgeQ12/Angular_Admision_Envios.git
cd posta-backend
docker compose up -d --build
```

Espera a que abra [Swagger local](https://localhost:7443/swagger/index.html) antes de iniciar Angular. El proxy de desarrollo necesita el certificado que se crea al levantar el backend.

### 2. Arrancar el frontend

En la misma terminal cambia a la carpeta del cliente.

```bash
cd ../Angular_Admision_Envios
npm ci
npm start
```

| Recurso local | Dirección |
|---|---|
| Aplicación | [https://localhost:4200](https://localhost:4200) |
| API y Swagger | [https://localhost:7443/swagger/index.html](https://localhost:7443/swagger/index.html) |

En VS Code, el perfil `ng serve` de [.vscode/launch.json](.vscode/launch.json) ejecuta la tarea `npm: start` y abre la aplicación en Chrome.

### 3. Probar el recorrido

Obtén las credenciales de desarrollo siguiendo el [README del backend](https://github.com/JorgeQ12/posta-backend#readme). Para probar una venta completa, entra como `operador`, abre **Tarifas** y pulsa **Probar**. Revisa el paquete, completa los datos de las dos personas y confirma el importe. Guarda el número de guía para buscarlo en **Ventas**.

<a id="flujos"></a>

## Flujos de usuario

En los diagramas, cada ruta de la API lleva el prefijo `/api/v1`. El navegador se comunica con un único origen HTTPS. El proxy reenvía cada petición al servicio correspondiente.

### 1. Iniciar y recuperar la sesión

La cuenta `consulta` permite cotizar y reimprimir. La cuenta `operador` añade el permiso de registrar ventas. Al recargar, Posta recupera la sesión si la cookie sigue vigente y descarta el borrador.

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
            P->>P: Verifica el permiso de la ruta
        else Sesión ausente o vencida
            S-->>P: 401
            P-->>U: Vuelve a Ingreso
        end
    end
```

### 2. Cotizar y confirmar una venta

**La guía se asigna al registrar la venta.** Con el peso y el valor declarado, Posta muestra una estimación. Cuando dispone de las medidas, solicita el cobro a Tarifas. La revisión reúne el paquete y los datos de ambas personas antes de confirmar.

```mermaid
sequenceDiagram
    actor O as Operador
    participant P as Posta
    participant T as Tarifas
    participant A as Admisión
    P->>T: GET /tarifas/vigente
    T-->>P: Precios, rangos y límites
    O->>P: Ingresa peso, valor y medidas
    P->>T: POST /envios/cotizacion
    T-->>P: 200 · Desglose y total
    O->>P: Completa las personas y acepta el total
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
    end
```

> [!IMPORTANT]
> Ante un `409`, el cliente debe aceptar el nuevo total antes de que el operador confirme de nuevo. La venta solo queda registrada cuando Admisión responde `201`.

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
    alt Selecciona una fila
        U->>P: Solicita guía o factura
        P->>A: GET /envios/{numeroGuia}
        A-->>P: 200 · Datos originales
    else Busca por número de guía
        U->>P: Ingresa el número
        P->>A: GET /envios/{numeroGuia}
        A-->>P: 200 · Datos originales
        U->>P: Elige guía o factura
    end
    P->>D: Entrega el detalle y el tipo de documento
    D-->>U: Vista previa
    U->>D: Imprimir
    D-->>U: Diálogo del navegador en A4
```

La guía incluye el número en código de barras Code 39. La factura de muestra se emite a nombre del remitente. Su QR contiene la marca, el número de guía y el total en pesos colombianos. Se genera localmente y omite los datos personales.

<a id="arquitectura"></a>

## Arquitectura

En el proyecto `admision-envios`, [el enrutador](src/app/app.routes.ts) carga cada funcionalidad bajo demanda con `loadChildren`. Cada carpeta de `features` contiene su archivo `*.routes.ts` y una única página en `page/`. Los componentes independientes separan plantilla, estilos y lógica en archivos HTML, CSS y TypeScript.

```mermaid
graph TD
    R["Router y guard de sesión"] --> I["Ingreso"]
    R --> N["Nuevo envío"]
    R --> V["Ventas"]
    R --> T["Tarifas"]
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
| `/nuevo-envio` | [Nuevo envío](src/app/features/nuevo-envio/page/nuevo-envio.page.ts) | Con `tarifas.leer` se puede cotizar. Para capturar las personas y confirmar la venta se necesita `envios.registrar`. |
| `/ventas` | [Ventas](src/app/features/ventas/page/ventas.page.ts) | Requiere `ventas.leer`. La búsqueda por guía y la reimpresión utilizan `envios.leer`. |
| `/tarifas` | [Tarifas](src/app/features/tarifas/page/tarifas.page.ts) | Requiere `tarifas.leer`. Muestra los valores vigentes y permite probar un paquete. |

### Responsabilidades

| Carpeta | Qué contiene |
|---|---|
| [core](src/app/core/) | Sesión, permisos, guard e interceptores HTTP. |
| [features](src/app/features/) | Una página por funcionalidad y los componentes, servicios y validadores propios de cada flujo. |
| [shared](src/app/shared/) | Navegación, vista previa de documentos, modelos comunes, cálculo local y cliente de tarifas. |
| [styles](src/styles/) | Tokens visuales, estilos de base y reglas para imprimir en A4. |

En **Nuevo envío**, la [estimación local](src/app/shared/utils/cotizacion.utils.ts) usa los parámetros recibidos del backend. El mismo [formulario de persona](src/app/features/nuevo-envio/components/datos-persona/datos-persona.component.ts) captura remitente y destinatario. El [borrador](src/app/features/nuevo-envio/services/borrador-envio.service.ts) mantiene el paso y los campos al navegar a otra página. Nuevo envío y Ventas comparten la [vista de documentos](src/app/shared/components/vista-documento/vista-documento.component.ts).

Las carpetas técnicas usan nombres en inglés. Los nombres de negocio van en español y mantienen sufijos como `.page.ts`, `.component.ts` y `.service.ts`. Los textos se agrupan en `constants/` y las rutas en `config/`. Cada componente importa sus iconos de `@lucide/angular` y usa los [tokens CSS](src/styles/tokens.css).

[Ver árbol de archivos y dependencias](#referencia)

<a id="configuracion"></a>

## Configuración

| Archivo o ajuste | Comportamiento |
|---|---|
| [angular.json](angular.json) | `npm start` sirve el perfil `development` por HTTPS en `localhost:4200`. `npm run build` usa `production`. |
| [environment.ts](src/environments/environment.ts) y [environment.development.ts](src/environments/environment.development.ts) | `apiUrl` vale `/api/v1` en ambos entornos. El perfil de desarrollo sustituye el archivo de producción y establece `production: false`. Todo el contenido de los dos archivos es público. |
| [proxy.conf.mjs](proxy.conf.mjs) | Reenvía `/api/**` desde `https://localhost:4200` a `https://localhost:7443`, verifica el certificado del destino y adapta el encabezado `Origin` del servidor local de Angular. |
| `POSTA_CA` | Variable opcional del proceso de desarrollo. El proxy usa el primer certificado disponible entre esa ruta, `../.local/ca.crt` y `../posta-backend/.local/ca.crt`. Tras cambiarla, reinicia `npm start`. |
| [vercel.json](vercel.json) | Publica la compilación estática y reenvía las rutas de la API a los tres servicios de Render. El proxy de `ng serve` solo se utiliza en desarrollo. |
| Docker Compose del backend | La entrada HTTPS usa `127.0.0.1:7443` hacia el puerto `443` del proxy. PostgreSQL se publica en `127.0.0.1:5449` hacia el puerto `5432` del contenedor. |
| Conexiones del backend | El contenedor de preparación genera la configuración privada de cada API en `.local/docker/`. Las claves `ConnectionStrings:Lectura` y `ConnectionStrings:Escritura` de la base `admision_envios` se cargan en el servidor. |

Si el certificado se encuentra en otra carpeta, define `POSTA_CA` con su ruta antes de iniciar Angular. En PowerShell puedes usar una ruta relativa.

```powershell
$env:POSTA_CA = '../posta-backend/.local/ca.crt'
npm start
```

El navegador recibe el JWT mediante la cookie `__Host-sesion` con `HttpOnly`, `Secure`, `SameSite=Strict` y `Path=/`. [SesionService](src/app/core/services/sesion.service.ts) conserva en una señal el usuario, el vencimiento, el rol y los permisos. El [guard](src/app/core/guards/sesion.guard.ts) recupera la sesión al recargar. El [interceptor](src/app/core/interceptors/sesion.interceptor.ts) descarta una sesión vencida ante un `401` de una solicitud protegida de ese usuario.

<a id="api"></a>

## Contrato HTTP

El cliente consume **nueve operaciones** de las API de Seguridad, Tarifas y Admisión. El backend las expone con Carter y Minimal API. Los enlaces de cada operación conducen al archivo de configuración que usa Angular.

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

### Ejemplos con cURL

Los ejemplos siguen el orden de una venta en el entorno local. Usa Bash o Git Bash en la carpeta del frontend y mantén la misma terminal hasta cerrar la sesión. El comando de inicio de sesión guarda la cookie en un archivo temporal. Las fechas, los números de guía y las tarifas de las respuestas son ejemplos del contrato.

```bash
origen="https://localhost:7443"
ca="${POSTA_CA:-../posta-backend/.local/ca.crt}"
if [ ! -f "$ca" ]; then ca="../.local/ca.crt"; fi
cookies=$(mktemp)
trap 'rm -f -- "$cookies"' EXIT
```

Los `POST` y `DELETE` del cliente requieren un `Origin` igual al origen HTTPS que autorizan las API. Los `POST` envían JSON. Las operaciones protegidas usan la cookie emitida al iniciar sesión. Los comandos llaman directamente a Docker y mantienen la verificación TLS con el certificado local.

> [!NOTE]
> Ejecuta primero el inicio de sesión y deja el cierre para el final. El paso 6 registra una venta real en el entorno local. Los demás pasos permiten consultar, cotizar o recuperar registros existentes.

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
    "envios.registrar"
  ]
}
```

**cURL**

```bash
curl -sS --cacert "$ca" -X GET "$origen/api/v1/sesion" \
  -H "Accept: application/json" -b "$cookies"
```

</details>

<details>
<summary><strong>3. Listar ciudades</strong> · <code>GET /api/v1/ciudades</code></summary>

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

</details>

<details>
<summary><strong>5. Cotizar el paquete</strong> · <code>POST /api/v1/envios/cotizacion</code></summary>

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

</details>

<details>
<summary><strong>7. Recuperar una guía</strong> · <code>GET /api/v1/envios/{numeroGuia}</code></summary>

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

</details>

<details>
<summary><strong>8. Consultar ventas</strong> · <code>GET /api/v1/reportes/ventas</code></summary>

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
curl -sS --cacert "$ca" -X DELETE "$origen/api/v1/sesion" \
  -H "Accept: application/json" -b "$cookies" -c "$cookies" \
  -H "Origin: $origen" -w "\nHTTP %{http_code}\n"
```

</details>

<a id="pruebas"></a>

## Pruebas

```bash
npm test -- --watch=false
```

Angular ejecuta la suite una vez con `@angular/build:unit-test`, Vitest y jsdom. Para mantener las pruebas activas mientras editas, usa `npm test`. El proyecto no tiene configurada la generación automática de cobertura.

<details>
<summary>Ver los seis archivos de pruebas y los casos que cubren</summary>

| Archivo | Qué comprueba |
|---|---|
| [Navegación](src/app/app.component.spec.ts) | Redirección a Ingreso cuando se intenta abrir Ventas sin una sesión válida. |
| [Cotización](src/app/shared/utils/cotizacion.utils.spec.ts) | Precios para 4, 8 y 15 kg, fracciones de kilo, cambio de rango, topes y estimación con medidas incompletas. |
| [Paquete](src/app/features/nuevo-envio/validators/paquete.validator.spec.ts) | Conversión de centímetros a metros y medidas positivas. |
| [Personas](src/app/features/nuevo-envio/validators/persona.validator.spec.ts) | Número de documento, ceros iniciales, letras acentuadas y direcciones. |
| [Ventas](src/app/features/ventas/page/ventas.page.spec.ts) | Paginación, búsqueda histórica y rechazo de números de guía inválidos antes de llamar al servidor. |
| [QR](src/app/shared/components/factura/codigo-qr.utils.spec.ts) | Estabilidad del código al reimprimir y cambios al modificar la guía o el importe. |

</details>

Para comprobar la impresión, abre una venta, genera la guía y la factura y revisa cada vista previa en A4. Al escanear la factura deben coincidir el número de guía y el total.

<a id="despliegue"></a>

## Despliegue

### Compilación de producción

```bash
npm run build
```

[Angular CLI](angular.json) genera los archivos estáticos con nombres versionados en `dist/admision-envios/browser/`. Para recompilar con el perfil de desarrollo al guardar, usa `npm run watch`.

| Presupuesto de compilación | Advertencia | Error |
|---|---:|---:|
| Carga inicial | 500 kB | 1 MB |
| CSS de cada componente | 4 kB | 8 kB |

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

<a id="referencia"></a>

## Referencia

<details>
<summary><strong>Estructura de directorios</strong> · 130 archivos versionados</summary>

El árbol incluye las fuentes, los recursos y la configuración del repositorio. Los archivos generados por la instalación, la compilación y las pruebas se excluyen conforme a [.gitignore](.gitignore).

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

<details>
<summary><strong>Dependencias y librerías</strong> · 10 de aplicación y 7 de desarrollo y pruebas</summary>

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

</details>

### Solución de problemas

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

### Contacto y soporte

Para informar un problema del frontend, usa el [repositorio de Angular_Admision_Envios](https://github.com/JorgeQ12/Angular_Admision_Envios). Incluye la ruta de la página, el perfil, los pasos para reproducir el problema y el estado HTTP si corresponde. Omite contraseñas, cookies y datos personales. Para errores del contrato o de persistencia, consulta [posta-backend](https://github.com/JorgeQ12/posta-backend).

[Volver al inicio rápido](#inicio-local) · [Flujos de usuario](#flujos) · [Contrato HTTP](#api)
