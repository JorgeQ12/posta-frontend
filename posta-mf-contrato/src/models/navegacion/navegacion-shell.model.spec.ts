import { DestinoPortal, type ServicioNavegacion } from 'posta-mf-contrato';

declare const navegacion: ServicioNavegacion;
declare const clic: MouseEvent;
const ruta = navegacion.enlace(DestinoPortal.Tarifas);
if (ruta !== null) {
  navegacion.ir(ruta, clic) satisfies Promise<boolean>;
  navegacion.ir(ruta) satisfies Promise<boolean>;
}

// @ts-expect-error El catálogo puede denegar el enlace.
navegacion.ir(ruta);
// @ts-expect-error Un destino se solicita por su identificador, nunca por URL.
navegacion.enlace('/tarifas');
// @ts-expect-error El evento opcional es el clic nativo.
navegacion.ir('/tarifas', true);
