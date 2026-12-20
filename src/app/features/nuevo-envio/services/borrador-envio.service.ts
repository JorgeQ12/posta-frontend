import { TIPOS_DOCUMENTO } from '../../../shared/constants/documentos.constants';
import { FORMATO } from '../../../shared/constants/formato.constants';
import { PASO, UNIDAD } from '../constants/nuevo-envio.constants';
import { effect, inject, Injectable, signal } from '@angular/core';
import { FormBuilder, ValidatorFn, Validators } from '@angular/forms';
import { SesionService } from '../../../core/services/sesion.service';
import type { Paquete, TipoDocumento } from '../../../shared/models/detalle-envio.model';
import type { Unidad } from '../models/registro-envio.model';
import { decimalValido, enMetros } from '../validators/paquete.validator';
import { direccionValida, documentoValido, nombreValido } from '../validators/persona.validator';

/** Adapta la validación decimal a los controles de peso y dimensiones. */
const medidaPositiva: ValidatorFn = (control) =>
  decimalValido(control.value) ? null : { medida: true };
const formatoMedida = new Intl.NumberFormat(FORMATO.idioma, {
  useGrouping: false,
  maximumFractionDigits: 10,
});
const formatoPesos = new Intl.NumberFormat(FORMATO.idioma, { maximumFractionDigits: 0 });

@Injectable({ providedIn: 'root' })
export class BorradorEnvioService {
  private readonly sesion = inject(SesionService);
  private readonly fb = inject(FormBuilder).nonNullable;
  readonly paso = signal<number>(PASO.cotizacion);
  readonly editando = signal(false);

  readonly formulario = this.fb.group({
    paquete: this.fb.group({
      peso: ['', medidaPositiva],
      valorDeclarado: ['', [Validators.required, Validators.pattern(/^[1-9]\d{0,2}(\.\d{3})*$/)]],
      largo: ['', medidaPositiva],
      ancho: ['', medidaPositiva],
      alto: ['', medidaPositiva],
      unidad: this.fb.control<Unidad>(UNIDAD.metros),
    }),
    remitente: this.crearPersona(),
    destinatario: this.crearPersona(),
  });

  /** Descarta los datos personales del borrador cuando se cierra la sesión. */
  constructor() {
    effect(() => {
      if (!this.sesion.sesion()) this.limpiar();
    });
  }

  /** Crea un grupo con validación independiente para el remitente o destinatario. */
  private crearPersona() {
    const obligatorio = [Validators.required, Validators.pattern(nombreValido)];
    const opcional = Validators.pattern(nombreValido);
    const tipoDocumento = this.fb.control<TipoDocumento>(TIPOS_DOCUMENTO.cc);
    return this.fb.group({
      tipoDocumento,
      documento: this.fb.control('', [
        Validators.required,
        (c) => (documentoValido(tipoDocumento.value, c.value) ? null : { documento: true }),
      ]),
      primerNombre: ['', obligatorio],
      segundoNombre: ['', opcional],
      primerApellido: ['', obligatorio],
      segundoApellido: ['', opcional],
      telefono: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      idCiudad: ['', Validators.required],
      direccion: ['', [Validators.required, Validators.pattern(direccionValida)]],
    });
  }

  /** Presenta el paquete en la unidad elegida sin alterar los datos de las personas. */
  cargarPaquete(paquete: Paquete, unidad: Unidad = UNIDAD.metros) {
    const factor = unidad === UNIDAD.centimetros ? 100 : 1;
    /** Convierte una dimensión en metros al formato elegido y deja vacías las medidas pendientes. */
    const medida = (valor: number) => (valor ? formatoMedida.format(valor * factor) : '');
    this.formulario.controls.paquete.setValue({
      peso: paquete.peso ? formatoMedida.format(paquete.peso) : '',
      valorDeclarado: paquete.valorDeclarado ? formatoPesos.format(paquete.valorDeclarado) : '',
      largo: medida(paquete.largo),
      ancho: medida(paquete.ancho),
      alto: medida(paquete.alto),
      unidad,
    });
  }

  /** Intercambia todos los datos del remitente y destinatario en una sola actualización. */
  intercambiar() {
    const { remitente, destinatario } = this.formulario.getRawValue();
    this.formulario.patchValue({ remitente: destinatario, destinatario: remitente });
  }

  /** Restablece el formulario, el paso inicial y el modo de edición. */
  limpiar() {
    this.formulario.reset();
    this.paso.set(PASO.cotizacion);
    this.editando.set(false);
  }
}

export type FormularioPersona = BorradorEnvioService['formulario']['controls']['remitente'];
export type FormularioPaquete = BorradorEnvioService['formulario']['controls']['paquete'];

/** Normaliza las cifras colombianas y las dimensiones antes de cotizar o registrar. */
export function leerPaquete(datos: ReturnType<FormularioPaquete['getRawValue']>): Paquete {
  return {
    peso: Number(datos.peso.replace(',', '.')),
    valorDeclarado: Number(datos.valorDeclarado.replaceAll('.', '')),
    largo: enMetros(datos.largo, datos.unidad),
    ancho: enMetros(datos.ancho, datos.unidad),
    alto: enMetros(datos.alto, datos.unidad),
  };
}
