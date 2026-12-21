import type { ContextoShell } from 'posta-mf-contrato';

const ingreso: ContextoShell = {
  mf: { id: 'posta-login-mf' },
  rutaBase: '/ingreso',
  rutaActual: '/ingreso?expirada=1',
};

// @ts-expect-error El MF no cambia su identidad.
ingreso.mf.id = 'posta-ventas-mf';
// @ts-expect-error Solo el Shell cambia la ruta de la visita.
ingreso.rutaActual = '/ventas';
// @ts-expect-error La sesión no forma parte del contexto público.
ingreso.sesion;
// @ts-expect-error La ruta base es obligatoria incluso en un MF de una pantalla.
({ mf: ingreso.mf, rutaActual: ingreso.rutaActual }) satisfies ContextoShell;
