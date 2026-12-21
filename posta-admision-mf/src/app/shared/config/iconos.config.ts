import type { LucideConfig } from '@lucide/angular';

/** Medidas de los iconos de las acciones, el formulario y el comprobante de venta. */
export const ICONOS = {
  base: { size: 16, strokeWidth: 2 } satisfies Partial<LucideConfig>,
  tamano: {
    detalle: 14,
    indicador: 15,
    compacto: 17,
    regular: 19,
    destacado: 20,
    trayecto: 25,
    ventaConfirmada: 30,
  },
  grosor: {
    ventaConfirmada: 2.5,
  },
} as const;
