import { environment } from '../../../environments/environment';

export const ENDPOINTS_SESION = {
  sesion: `${environment.apiUrl}/sesion`,
} as const;
