import { DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  type OnChanges,
  output,
  type SimpleChanges,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { LucideLockKeyhole, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { ErrorTarifa } from '../../enums/tarifa.enum';
import type { Tarifa } from '../../models/tarifa.model';
import { TipoNumero } from './directives/numero/enums/tipo-numero.enum';
import { NumeroDirective } from './directives/numero/numero.directive';
import {
  EntradaDirective,
  ValidacionCampoDirective,
} from './directives/validacion-campo/validacion-campo.directive';
import { crearFormularioTarifa, crearTramo, prepararTarifa } from './utils/formulario-tarifa.utils';

/** Conserva los valores locales hasta que la página confirme el guardado o cancele la edición. */
@Component({
  selector: 'app-formulario-tarifa',
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    LucideLockKeyhole,
    LucidePlus,
    LucideTrash2,
    NumeroDirective,
    EntradaDirective,
    ValidacionCampoDirective,
  ],
  templateUrl: './formulario-tarifa.component.html',
  styleUrl: './formulario-tarifa.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormularioTarifaComponent implements OnChanges {
  readonly tarifa = input.required<Tarifa>();
  readonly editando = input.required<boolean>();
  /** Suspende la edición durante el envío y ante conflictos o denegaciones de acceso. */
  readonly bloqueado = input.required<boolean>();
  readonly error = input<ErrorTarifa | null>(null);
  /** Propone la tarifa con sus intervalos contiguos y el identificador original. */
  readonly guardar = output<Tarifa>();

  private readonly raiz = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly inyector = inject(Injector);
  private envioIntentado = false;
  private divisionFallida = false;

  protected readonly iconos = ICONOS;
  protected readonly formato = FORMATO;
  protected readonly numero = TipoNumero;
  protected readonly errorTarifa = ErrorTarifa;
  protected formulario!: ReturnType<typeof crearFormularioTarifa>;

  /** Una respuesta de error debe mantener el borrador, incluidos los textos incompletos. */
  ngOnChanges(cambios: SimpleChanges<FormularioTarifaComponent>): void {
    if (cambios.tarifa || cambios.editando) {
      this.formulario = crearFormularioTarifa(this.tarifa(), this.editando());
      this.divisionFallida = false;
      this.envioIntentado = false;
    }
  }

  protected get recargos() {
    return this.formulario.controls.recargos;
  }

  private get maximo() {
    return this.formulario.controls.valorMaximo;
  }

  protected get mostrarErrores(): boolean {
    return this.envioIntentado && this.formulario.invalid && !this.bloqueado();
  }

  protected get limiteAnteriorAlMaximo(): number {
    return this.recargos.at(-2)?.controls.hasta.value ?? 0;
  }

  protected excedeMaximo(limite: number | null): boolean {
    return limite !== null && this.maximo.valid && limite >= this.maximo.value;
  }

  /** El primer peso incluido en pantalla sigue al límite inferior exclusivo de la API. */
  protected inicioRango(indice: number): number | null {
    if (indice === 0) {
      return 1;
    }
    const anterior = this.recargos.at(indice - 1).controls.hasta.value;
    return anterior === null ? null : anterior + 1;
  }

  protected mostrarCruce(indice: number, minimo: number | null): boolean {
    const campo = this.recargos.at(indice).controls.hasta;
    if (campo.invalid || this.excedeMaximo(campo.value)) {
      return false;
    }
    const anteriorTocado = indice > 0 && this.recargos.at(indice - 1).controls.hasta.touched;
    return (
      (campo.touched || anteriorTocado) &&
      (minimo === null || campo.value === null || campo.value < minimo)
    );
  }

  private get pesosDisponibles(): number {
    return this.maximo.value - this.limiteAnteriorAlMaximo;
  }

  protected get mostrarFaltaEspacio(): boolean {
    return this.divisionFallida && this.formulario.valid && this.pesosDisponibles < 2;
  }

  /** Al dividir el tramo final cada mitad conserva su tasa y cubre al menos un peso. */
  protected agregarTramo(): void {
    if (this.bloqueado() || !this.validar()) {
      return;
    }
    const disponibles = this.pesosDisponibles;
    this.divisionFallida = disponibles < 2;
    if (this.divisionFallida) {
      return;
    }

    const indice = this.recargos.length - 1;
    const tope = this.limiteAnteriorAlMaximo + Math.floor(disponibles / 2);
    const tasa = this.recargos.at(indice).controls.tasa.value;
    this.recargos.insert(indice, crearTramo(tope, tasa));
    this.enfocar(`#hasta-${indice}`);
  }

  protected quitarTramo(indice: number): void {
    if (!this.bloqueado() && indice >= 0 && indice < this.recargos.length - 1) {
      this.recargos.removeAt(indice);
    }
  }

  protected seleccionar(evento: FocusEvent): void {
    if (evento.target instanceof HTMLInputElement) {
      evento.target.select();
    }
  }

  private validar(): boolean {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) {
      this.enfocar('input.invalido');
    }
    return this.formulario.valid;
  }

  private enfocar(selector: string): void {
    afterNextRender(
      () => {
        const campo = this.raiz.nativeElement.querySelector<HTMLInputElement>(selector);
        campo?.focus({ preventScroll: true });
        campo?.scrollIntoView({ block: 'center' });
      },
      { injector: this.inyector },
    );
  }

  protected enviar(): void {
    if (this.bloqueado() || !this.editando()) {
      return;
    }
    this.envioIntentado = true;
    if (!this.validar()) {
      return;
    }

    this.guardar.emit(prepararTarifa(this.formulario, this.tarifa().idTarifa));
  }
}
