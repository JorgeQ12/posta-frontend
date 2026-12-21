import { Injectable, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SERVICIOS_SHELL } from '../../../core/integracion-shell/tokens/servicios-shell.token';
import { FORMATO } from '../../../shared/constants/formato.constants';
import { LONGITUD_DIRECCION, PASO, UNIDAD } from '../constants/nuevo-envio.constants';
import type { Paquete, Persona, RegistroEnvio, TipoDocumento } from '../models/admision-api.model';
import type { BorradorEnvio, PasoEnvio, Unidad } from '../models/nuevo-envio.model';
import { esBorrador } from '../validators/borrador.validator';
import { medidaPositiva, pesosEnteros } from '../validators/paquete.validator';
import { DIRECCION, documentoValido, NOMBRE } from '../validators/persona.validator';

const medida = new Intl.NumberFormat(FORMATO.idioma, {
  useGrouping: false,
  maximumFractionDigits: 10,
});

function paraRegistro(datos: Persona): Persona {
  return {
    ...datos,
    direccion: datos.direccion.trim(),
    segundoNombre: datos.segundoNombre || undefined,
    segundoApellido: datos.segundoApellido || undefined,
  };
}

/** Mantiene la captura en memoria y restaura la etapa al regresar desde otro módulo. */
@Injectable()
export class BorradorEnvioService {
  private readonly estado = inject(SERVICIOS_SHELL, { optional: true })?.estado;
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly etapaActual = signal<PasoEnvio>(PASO.cotizacion);
  private readonly enEdicion = signal(false);

  readonly paso = this.etapaActual.asReadonly();
  readonly editando = this.enEdicion.asReadonly();
  readonly totalRestaurado: number | null = null;
  readonly formulario = this.fb.group({
    remitente: this.persona(),
    destinatario: this.persona(),
    paquete: this.fb.group({
      peso: this.fb.control('', medidaPositiva),
      valorDeclarado: this.fb.control<number | null>(null, [
        Validators.required,
        Validators.min(1),
        pesosEnteros,
      ]),
      largo: this.fb.control('', medidaPositiva),
      ancho: this.fb.control('', medidaPositiva),
      alto: this.fb.control('', medidaPositiva),
      unidad: this.fb.control<Unidad>(UNIDAD.centimetros),
    }),
  });

  constructor() {
    const borrador = this.estado?.leer();
    if (esBorrador(borrador)) {
      this.formulario.patchValue(borrador.datos);
      this.etapaActual.set(borrador.paso);
      this.enEdicion.set(borrador.editando);
      this.totalRestaurado = borrador.ultimoTotal;
    }
  }

  private persona() {
    const tipoDocumento = this.fb.control<TipoDocumento>('CC');
    const obligatorio = [Validators.required, Validators.pattern(NOMBRE)];
    return this.fb.group({
      tipoDocumento,
      documento: this.fb.control('', [
        Validators.required,
        (control) =>
          documentoValido(tipoDocumento.value, control.value) ? null : { documento: true },
      ]),
      primerNombre: this.fb.control('', obligatorio),
      segundoNombre: this.fb.control('', Validators.pattern(NOMBRE)),
      primerApellido: this.fb.control('', obligatorio),
      segundoApellido: this.fb.control('', Validators.pattern(NOMBRE)),
      telefono: this.fb.control('', [Validators.required, Validators.pattern(/^\d+$/)]),
      direccion: this.fb.control('', [
        Validators.required,
        Validators.maxLength(LONGITUD_DIRECCION),
        Validators.pattern(DIRECCION),
      ]),
      idCiudad: this.fb.control('', Validators.required),
    });
  }

  /** Al editar desde revisión se vuelve a ella directamente al completar la corrección. */
  cambiarPaso(destino: PasoEnvio): void {
    this.enEdicion.set(this.paso() === PASO.revision && destino !== PASO.revision);
    this.etapaActual.set(destino);
  }

  /** Convierte exclusivamente las dimensiones para conservar peso y valor en edición. */
  cambiarUnidad(paquete: Paquete, unidad: Unidad): void {
    const grupo = this.formulario.controls.paquete;
    if (grupo.controls.unidad.value === unidad) {
      return;
    }
    const escala = unidad === UNIDAD.metros ? 1 : FORMATO.centimetrosPorMetro;
    const convertir = (metros: number) => (metros ? medida.format(metros * escala) : '');
    grupo.patchValue({
      unidad,
      largo: convertir(paquete.largo),
      ancho: convertir(paquete.ancho),
      alto: convertir(paquete.alto),
    });
  }

  /** Intercambia grupos completos, incluidas las correcciones de datos recuperados. */
  intercambiar(): void {
    const { remitente, destinatario } = this.formulario.getRawValue();
    this.formulario.patchValue({ remitente: destinatario, destinatario: remitente });
  }

  /** Prepara exactamente los datos que se muestran al revisar y se envían al registrar. */
  prepararDatos(paquete: Paquete): Omit<RegistroEnvio, 'totalAceptado'> {
    const { remitente, destinatario } = this.formulario.getRawValue();
    return {
      paquete,
      remitente: paraRegistro(remitente),
      destinatario: paraRegistro(destinatario),
    };
  }

  /** Guarda datos planos de esta sesión. El importe anterior solo sirve para comparar al volver. */
  conservar(total: number | null): void {
    if (!this.estado) return;
    const datos = this.formulario.getRawValue();
    const { peso, valorDeclarado, largo, ancho, alto, unidad } = datos.paquete;
    if (
      !peso &&
      valorDeclarado === null &&
      !largo &&
      !ancho &&
      unidad === UNIDAD.centimetros &&
      !alto &&
      !datos.remitente.documento &&
      !datos.destinatario.documento
    ) {
      this.estado.guardar(null);
      return;
    }
    this.estado.guardar({
      paso: this.paso(),
      editando: this.editando(),
      datos,
      ultimoTotal: this.paso() === PASO.cotizacion ? null : total,
    } satisfies BorradorEnvio);
  }

  /** Descarta el borrador al limpiar la captura o recibir la guía asignada. */
  limpiar(): void {
    this.estado?.guardar(null);
    this.etapaActual.set(PASO.cotizacion);
    this.enEdicion.set(false);
    this.formulario.reset();
  }
}
