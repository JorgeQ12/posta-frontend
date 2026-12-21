import { HttpContextToken } from '@angular/common/http';

/** Las actualizaciones automáticas conservan la sesión y no interrumpen el formulario. */
export const EN_SEGUNDO_PLANO = new HttpContextToken(() => false);
