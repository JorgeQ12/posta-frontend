export const TIPOS_AVISO = {
  conexion: 'conexion',
  servicio: 'servicio',
} as const;

export type TipoAviso = (typeof TIPOS_AVISO)[keyof typeof TIPOS_AVISO];
