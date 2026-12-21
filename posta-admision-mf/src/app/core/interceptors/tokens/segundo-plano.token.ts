import { HttpContextToken } from '@angular/common/http';

/** El sondeo de tarifas y la recotización silenciosa mantienen disponible el formulario. */
export const EN_SEGUNDO_PLANO = new HttpContextToken(() => false);
