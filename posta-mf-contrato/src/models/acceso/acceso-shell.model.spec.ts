import type { Credenciales, ResultadoIngreso, ServicioAcceso } from 'posta-mf-contrato';

declare const acceso: ServicioAcceso;
declare const datos: Credenciales;
acceso.ingresar(datos) satisfies Promise<ResultadoIngreso>;

// @ts-expect-error No se permiten intentos sin clave.
acceso.ingresar({ usuario: 'ejemplo' });
// @ts-expect-error La clave recibida no se sobrescribe.
datos.clave = '';
// @ts-expect-error El resultado del ingreso no entrega un token al MF.
(await acceso.ingresar(datos)).token;
