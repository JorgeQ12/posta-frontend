import type { ErrorCampo } from '../enums/error-campo.enum';

export interface AvisoCampo {
  tipo: ErrorCampo;
  texto?: string;
}
