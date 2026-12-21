import type { DocumentoVenta } from 'posta-mf-contrato';

export interface DocumentoAbierto {
  readonly vista: DocumentoVenta;
  readonly cerrar: () => void;
}
