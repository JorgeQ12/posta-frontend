import type { LucideConfig } from '@lucide/angular';

/** Los iconos sin ajustes propios heredan estos valores en toda la aplicación. */
export const ICONOS = {
  base: { size: 16, strokeWidth: 2 } satisfies Partial<LucideConfig>,
  tamano: {
    detalle: 14,
    indicador: 15,
    compacto: 17,
    control: 18,
    regular: 19,
    destacado: 20,
    amplio: 22,
    trayecto: 25,
    alerta: 28,
    ventaConfirmada: 30,
    confirmacion: 31,
    trayectoGuia: 36,
  },
  grosor: {
    documento: 1.6,
    ingreso: 1.8,
    ventaConfirmada: 2.5,
  },
} as const;
