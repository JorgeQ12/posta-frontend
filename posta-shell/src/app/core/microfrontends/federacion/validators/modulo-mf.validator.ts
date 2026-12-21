import type { ModuloMicrofrontend } from 'posta-mf-contrato';

/** Comprueba la entrada ESM antes de entregarla al orquestador. */
export function esModuloMf(valor: unknown): valor is ModuloMicrofrontend {
  return (
    typeof valor === 'object' &&
    valor !== null &&
    'montar' in valor &&
    typeof valor.montar === 'function'
  );
}
