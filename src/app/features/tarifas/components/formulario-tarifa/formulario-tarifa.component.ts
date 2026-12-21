import { DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  ElementRef,
  Injector,
  type OnChanges,
  type SimpleChanges,
  inject,
  input,
  output,
} from '@angular/core';
import {
  type AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LucideLockKeyhole, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { TipoNumero } from '../../../../shared/directives/numero/enums/tipo-numero.enum';
import { NumeroDirective } from '../../../../shared/directives/numero/numero.directive';
import {
  ContenedorCampoDirective,
  ValidacionCampoDirective,
} from '../../../../shared/directives/validacion-campo/validacion-campo.directive';
import { ErrorTarifa } from '../../enums/error-tarifa.enum';
import type { Tarifa } from '../../models/tarifa.model';

const porcentaje = [Validators.required, Validators.min(0), Validators.max(100)];
const mayorQueCero = [Validators.required, positivo];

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
  selector: 'app-formulario-tarifa',
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    LucideLockKeyhole,
    LucidePlus,
    LucideTrash2,
    NumeroDirective,
    ContenedorCampoDirective,
    ValidacionCampoDirective,
  ],
  templateUrl: './formulario-tarifa.component.html',
  styleUrl: './formulario-tarifa.component.css',
})
export class FormularioTarifaComponent implements OnChanges {
  protected readonly iconos = ICONOS;
  readonly tarifa = input.required<Tarifa>();
  readonly editando = input.required<boolean>();
  readonly guardando = input(false);
  readonly error = input<ErrorTarifa | null>(null);
  readonly guardar = output<Tarifa>();

  private sinEspacio = false;
  private intentoGuardar = false;
  protected readonly formato = FORMATO;
  protected readonly numero = TipoNumero;
  protected readonly ErrorTarifa = ErrorTarifa;
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly inyector = inject(Injector);
  private readonly constructorFormulario = inject(FormBuilder).nonNullable;
  private readonly maximo = this.constructorFormulario.control<number>(0, mayorQueCero);
  protected readonly recargos = new FormArray<ReturnType<typeof crearTramo>>([]);
  protected readonly formulario = this.constructorFormulario.group(
    {
      precioBase: [0, mayorQueCero],
      kilosBase: [0, mayorQueCero],
      precioKiloExtra: [0, [Validators.required, Validators.min(0)]],
      volumenMaximo: [0, mayorQueCero],
      valorMaximo: this.maximo,
      porcentajeIva: [0, porcentaje],
      recargos: this.recargos,
    },
    {
      validators: () =>
        this.recargos.controls.some(
          (tramo, indice) =>
            indice < this.recargos.length - 1 &&
            (this.excedeMaximo(tramo.controls.hasta.value) || this.rangoDesordenado(indice)),
        )
          ? { tramos: true }
          : null,
    },
  );

  /** Restaura los valores al cambiar de modo o recibir una nueva versión de la tarifa. */
  ngOnChanges(cambios: SimpleChanges<FormularioTarifaComponent>) {
    if (!cambios.tarifa && !cambios.editando) return;

    this.intentoGuardar = false;
    this.sinEspacio = false;
    const { recargos, porcentajeIva, ...valores } = this.tarifa();
    this.recargos.clear();
    this.formulario.reset({ ...valores, porcentajeIva: desplazarDecimales(porcentajeIva, 2) });
    const tramos = recargos.map(({ hasta, tasa }) =>
      crearTramo(hasta, desplazarDecimales(tasa, 2)),
    );
    if (this.editando() && !tramos.length) tramos.push(crearTramo(null, 0));
    this.recargos.push(tramos);
  }

  /** Selecciona el importe completo al entrar para facilitar su reemplazo. */
  protected seleccionar(evento: FocusEvent) {
    if (evento.target instanceof HTMLInputElement) evento.target.select();
  }

  /** La API excluye el límite inferior. En pantalla se indica el primer peso incluido. */
  protected inicioRango(indice: number) {
    if (indice === 0) return 1;
    const anterior = this.recargos.at(indice - 1).controls.hasta.value;
    return anterior === null ? null : anterior + 1;
  }

  /** El máximo debe dejar al menos un peso para el último rango. */
  protected get maximoInsuficiente() {
    return this.maximo.valid && this.maximo.value <= this.limiteAnteriorAlMaximo;
  }

  /** Cede el aviso al servidor si la edición se bloquea por conflicto o falta de acceso. */
  protected get mostrarErrores() {
    return this.intentoGuardar && this.formulario.invalid && !this.bloqueado;
  }

  /** Retira el aviso cuando se libera espacio o hay otro error que se debe corregir. */
  protected get mostrarFaltaEspacio() {
    return this.sinEspacio && this.formulario.valid && !this.admiteRango;
  }

  /** El último rango debe incluir al menos dos pesos para poder dividirlo. */
  private get admiteRango() {
    return this.maximo.value - this.limiteAnteriorAlMaximo >= 2;
  }

  /** Divide el rango final y deja seleccionado el nuevo límite para ajustarlo. */
  protected agregarTramo() {
    if (!this.validar()) return;
    this.sinEspacio = !this.admiteRango;
    if (this.sinEspacio) return;
    const ultimo = this.recargos.length - 1;
    const tasa = this.recargos.at(ultimo).controls.tasa.value;
    const medio = Math.floor((this.limiteAnteriorAlMaximo + this.maximo.value) / 2);
    this.recargos.insert(ultimo, crearTramo(medio, tasa));
    this.enfocar('#hasta-' + ultimo);
  }

  /** Une los intervalos adyacentes sin quitar el tope del valor declarado. */
  protected quitarTramo(indice: number) {
    if (indice < this.recargos.length - 1) this.recargos.removeAt(indice);
  }

  /** Usa el valor máximo declarado como tope del último tramo. */
  private hasta(indice: number) {
    return indice === this.recargos.length - 1
      ? this.maximo.value
      : (this.recargos.at(indice).controls.hasta.value ?? 0);
  }

  /** El máximo debe dejar espacio para el último tramo de recargo. */
  protected get limiteAnteriorAlMaximo() {
    return this.recargos.length > 1 ? this.hasta(this.recargos.length - 2) : 0;
  }

  /** Reserva el máximo declarado para el último rango. */
  protected excedeMaximo(tope: number | null) {
    return tope !== null && this.maximo.valid && tope >= this.maximo.value;
  }

  /** Cada tope debe cubrir al menos el primer peso del rango. */
  private rangoDesordenado(indice: number) {
    const tope = this.recargos.at(indice).controls.hasta.value;
    const desde = this.inicioRango(indice);
    return tope === null || desde === null || tope < desde;
  }

  /** Avisa del cruce al salir de cualquiera de los dos límites vecinos o al guardar. */
  protected mostrarCruce(indice: number) {
    const tope = this.recargos.at(indice).controls.hasta;
    if (tope.invalid || this.excedeMaximo(tope.value)) return false;
    const anteriorTocado = indice > 0 && this.recargos.at(indice - 1).controls.hasta.touched;
    return (tope.touched || anteriorTocado) && this.rangoDesordenado(indice);
  }

  /** Desplaza la vista al control solicitado cuando Angular ya ha pintado la fila. */
  private enfocar(selector: string) {
    afterNextRender(
      () => {
        const campo = this.elemento.nativeElement.querySelector<HTMLInputElement>(selector);
        campo?.focus({ preventScroll: true });
        campo?.scrollIntoView({ block: 'center' });
      },
      { injector: this.inyector },
    );
  }

  /** Muestra todos los errores y enfoca el primero antes de agregar rangos o guardar. */
  private validar() {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) this.enfocar('input[aria-invalid="true"]');
    return this.formulario.valid;
  }

  /** Impide editar y enviar la tarifa cuando hay un bloqueo o se está guardando. */
  protected get bloqueado() {
    return (
      this.guardando() ||
      this.error() === ErrorTarifa.Conflicto ||
      this.error() === ErrorTarifa.AccesoDenegado
    );
  }

  /** Reconstruye intervalos contiguos desde cero y conserva la versión que se editó. */
  protected enviar() {
    if (!this.editando() || this.bloqueado) return;
    this.intentoGuardar = true;
    if (!this.validar()) return;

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
