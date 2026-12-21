# Integración de un remoto

Los consumidores declaran `"posta-mf-contrato": "file:../posta-mf-contrato"` en su manifiesto. Compila primero el contrato desde el repositorio del frontend.

```bash
npm --prefix posta-mf-contrato run build
```

El Shell carga la clave que cada remoto expone en `federation.config.mjs`.

```js
import { MODULO_EXPUESTO } from 'posta-mf-contrato';

const exposes = {
  [MODULO_EXPUESTO]: './src/app/core/integracion-shell/montar.ts',
};
```

La función exportada debe ajustarse a `ModuloMicrofrontend['montar']`. El contrato obliga a entregar un `Montaje` por instancia. Consulta el [ciclo de vida](ciclo-de-vida.md) antes de modificar esa función.

Los imports de tipos se eliminan al compilar. Los valores ejecutables se incluyen en cada aplicación. Los enums se congelan en ejecución. El campo `exports` del paquete solo permite importar su raíz.

Un MF iniciado desde su propio puerto puede mostrar su interfaz local. El ingreso, la confirmación de una operación y la impresión dependen de las capacidades reales del Shell. Evita registrar servicios ficticios o redirecciones alternativas.
