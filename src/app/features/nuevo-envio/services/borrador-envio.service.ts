import { TIPOS_DOCUMENTO } from '../../../shared/constants/documentos.constants';
import { FORMATO } from '../../../shared/constants/formato.constants';
import { LONGITUD_DIRECCION, PASO, UNIDAD, type Unidad } from '../constants/nuevo-envio.constants';
import { inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ValidatorFn, Validators } from '@angular/forms';
import { SesionService } from '../../../core/services/sesion.service';
import type { Paquete, TipoDocumento } from '../../../shared/models/detalle-envio.model';
import { decimalValido, enMetros } from '../validators/paquete.validator';
import { direccionValida, documentoValido, nombreValido } from '../validators/persona.validator';

/** Adapta la validación decimal a los controles de peso y dimensiones. */
const medidaPositiva: ValidatorFn = (control) =>
  Validators.required(control) ?? (decimalValido(control.value) ? null : { medida: true });
const formatoMedida = new Intl.NumberFormat(FORMATO.idioma, {
  useGrouping: false,
  maximumFractionDigits: 10,
});

@Injectable({ providedIn: 'root' })
export class BorradorEnvioService {
  private readonly fb = inject(FormBuilder).nonNullable;
  readonly paso = signal<number>(PASO.cotizacion);
  readonly editando = signal(false);

  readonly formulario = this.fb.group({
    paquete: this.fb.group({
      peso: ['', medidaPositiva],
      valorDeclarado: this.fb.control<number | null>(null, [
        Validators.required,
        Validators.min(1),
        (control) => (Number.isSafeInteger(control.value) ? null : { entero: true }),
      ]),
      largo: ['', medidaPositiva],
      ancho: ['', medidaPositiva],
      alto: ['', medidaPositiva],
      unidad: this.fb.control<Unidad>(UNIDAD.centimetros),
    }),
    remitente: this.crearPersona(),
    destinatario: this.crearPersona(),
  });

  /** Vacía el borrador antes de que otra cuenta pueda abrir el formulario. */
  constructor() {
    inject(SesionService)
      .finSesion$.pipe(takeUntilDestroyed())
      .subscribe(() => this.limpiar());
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
      direccion: [
        '',
        [
          Validators.required,
          Validators.maxLength(LONGITUD_DIRECCION),
          Validators.pattern(direccionValida),
        ],
      ],
    });
  }

  /** Convierte solo las dimensiones y conserva la edición del peso y el valor declarado. */
  cambiarUnidad(paquete: Paquete, unidad: Unidad) {
    const grupo = this.formulario.controls.paquete;
    if (grupo.controls.unidad.value === unidad) return;
    const factor = unidad === UNIDAD.centimetros ? FORMATO.centimetrosPorMetro : 1;
    /** Convierte una dimensión en metros al formato elegido y deja vacías las medidas pendientes. */
    const medida = (valor: number) => (valor ? formatoMedida.format(valor * factor) : '');
    grupo.patchValue({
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
    peso: decimalValido(datos.peso) ? Number(datos.peso.replace(',', '.')) : 0,
    valorDeclarado: Number.isSafeInteger(datos.valorDeclarado) ? (datos.valorDeclarado ?? 0) : 0,
    largo: enMetros(datos.largo, datos.unidad),
    ancho: enMetros(datos.ancho, datos.unidad),
    alto: enMetros(datos.alto, datos.unidad),
  };
}
