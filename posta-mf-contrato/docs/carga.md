# Indicador de carga

Cada petición interactiva registra una operación con [ServicioCarga](../src/models/carga/carga-shell.model.ts). El Shell proporciona el indicador y mantiene el contador. La función devuelta libera únicamente esa operación.

```ts
const finalizar = servicios.carga?.iniciar();
try {
  await consultar();
} finally {
  finalizar?.();
}
```

En los interceptores de los MF protegidos, `finalize` de RxJS cubre tanto la terminación como la cancelación de la suscripción. La visita libera las referencias que todavía estén activas al retirarse. Las consultas silenciosas evitan registrar una operación. El ingreso utiliza el cliente HTTP del Shell.
