import type { ResultadoIngreso } from '../../enums/acceso/resultado-ingreso.enum.js';

/** Datos de un único intento. La contraseña se conserva tal como se escribió. */
export interface Credenciales {
  readonly usuario: string;
  readonly clave: string;
}

/** Capacidad exclusiva de Login. La cookie permanece en el navegador. */
export interface ServicioAcceso {
  ingresar(datos: Credenciales): Promise<ResultadoIngreso>;
}
