import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, input, output } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LucidePlus, LucideTrash2 } from '@lucide/angular';

import { FORMATO } from '../../../../shared/constants/formato.constants';
import type { Tarifa } from '../../../../shared/models/tarifa.model';
import { ErrorTarifa } from '../../constants/tarifas.constants';

const porcentaje = [Validators.required, Validators.min(0), Validators.max(100)];

/** Exige un valor mayor que cero sin imponer una cantidad mínima de decimales. */
function positivo(control: AbstractControl) {
  return Number.isFinite(control.value) && control.value > 0 ? null : { positivo: true };
}

/** Desplaza la coma entre porcentaje y fracción sin redondear las cifras introducidas. */
function desplazarDecimales(valor: number, posiciones: 2 | -2) {
  const [mantisa, exponente = '0'] = valor.toString().split('e');
  return Number(`${mantisa}e${Number(exponente) + posiciones}`);
}

/** Crea una fila editable con la tasa expresada en puntos porcentuales. */
function crearTramo(hasta: number | null, tasa: number) {
  return new FormGroup({
    hasta: new FormControl(hasta),
    tasa: new FormControl(tasa, { nonNullable: true, validators: porcentaje }),
  });
}

@Component({
  selector: 'app-editor-tarifa',
  imports: [ReactiveFormsModule, CurrencyPipe, LucidePlus, LucideTrash2],
  templateUrl: './editor-tarifa.component.html',
  styleUrl: './editor-tarifa.component.css',
})
export class EditorTarifaComponent implements OnInit {
  readonly tarifa = input.required<Tarifa>();
  readonly guardando = input(false);
  readonly error = input<ErrorTarifa | null>(null);
  readonly guardar = output<Tarifa>();
  readonly cancelar = output<void>();

  protected readonly formato = FORMATO;
  protected readonly ErrorTarifa = ErrorTarifa;
  private readonly constructorFormulario = inject(FormBuilder).nonNullable;
  private readonly maximo = this.constructorFormulario.control<number>(0, positivo);
  protected readonly recargos = new FormArray<ReturnType<typeof crearTramo>>([]);
  protected readonly formulario = this.constructorFormulario.group(
    {
      precioBase: [0, positivo],
      kilosBase: [0, positivo],
      precioKiloExtra: [0, [Validators.required, Validators.min(0)]],
      volumenMaximo: [0, positivo],
      valorMaximo: this.maximo,
      porcentajeIva: [0, porcentaje],
      recargos: this.recargos,
    },
    {
      validators: () =>
        this.recargos.controls.some((_, indice) => this.limiteInvalido(indice))
          ? { tramos: true }
          : null,
    },
  );

  /** Copia la tarifa vigente para que cancelar conserve los importes originales. */
  ngOnInit() {
    const { recargos, porcentajeIva, ...valores } = this.tarifa();
    this.formulario.patchValue({ ...valores, porcentajeIva: desplazarDecimales(porcentajeIva, 2) });
    for (const { hasta, tasa } of recargos) {
      this.recargos.push(crearTramo(hasta, desplazarDecimales(tasa, 2)));
    }
    if (!this.recargos.length) this.recargos.push(crearTramo(null, 0));
  }

  /** Divide el tramo final sin cambiar su tasa hasta que el usuario la edite. */
  protected agregarTramo() {
    const ultimo = this.recargos.length - 1;
    const tasa = this.recargos.at(ultimo).controls.tasa.value;
    this.recargos.insert(ultimo, crearTramo(null, tasa));
  }

  /** Une los intervalos adyacentes y conserva al menos un tramo. */
  protected quitarTramo(indice: number) {
    if (this.recargos.length > 1) this.recargos.removeAt(indice);
  }

  /** Usa el valor máximo declarado como tope del último tramo. */
  private hasta(indice: number) {
    return indice === this.recargos.length - 1
      ? this.maximo.value
      : (this.recargos.at(indice).controls.hasta.value ?? 0);
  }

  /** Comprueba que cada límite intermedio sea creciente e inferior al máximo. */
  protected limiteInvalido(indice: number) {
    if (indice === this.recargos.length - 1) return false;
    const hasta = this.hasta(indice);
    const desde = indice === 0 ? 0 : this.hasta(indice - 1);
    return hasta <= desde || hasta >= this.maximo.value;
  }

  /** Reconstruye intervalos contiguos desde cero y conserva la versión que se editó. */
  protected enviar() {
    if (
      this.guardando() ||
      this.error() === ErrorTarifa.Conflicto ||
      this.error() === ErrorTarifa.AccesoDenegado
    ) {
      return;
    }
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) return;

    const { recargos, porcentajeIva, ...valores } = this.formulario.getRawValue();
    this.guardar.emit({
      ...valores,
      idTarifa: this.tarifa().idTarifa,
      porcentajeIva: desplazarDecimales(porcentajeIva, -2),
      recargos: recargos.map(({ tasa }, indice) => ({
        desde: indice === 0 ? 0 : this.hasta(indice - 1),
        hasta: this.hasta(indice),
        tasa: desplazarDecimales(tasa, -2),
      })),
    });
  }
}
