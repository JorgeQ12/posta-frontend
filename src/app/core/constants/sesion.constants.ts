export const SESION = {
  metodos: { cerrar: 'DELETE' },
  parametroExpirada: 'expirada',
  permisoRuta: 'permiso',
} as const;

export const ERRORES = {
  sesionIncompleta:
    'La API de Seguridad no devolvió el rol y los permisos. Verifica la versión del servicio.',
  conexion: 'No se pudo conectar con el servidor. Revisa la conexión e inténtalo de nuevo.',
  servicio: 'El servicio no está disponible. Vuelve a intentarlo en unos minutos.',
} as const;
