import { LONGITUD_DIRECCION, REMITENTE } from '../../constants/nuevo-envio.constants';
import { TIPOS_DOCUMENTO } from '../../../../shared/constants/documentos.constants';
import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type FormControl, ReactiveFormsModule, ValueChangeEvent } from '@angular/forms';
import {
  LucideArrowRightLeft,
  LucideCircleCheck,
  LucidePencil,
  LucideSearch,
  LucideTriangleAlert,
} from '@lucide/angular';
import { ICONOS } from '../../../../shared/config/iconos.config';
import {
  catchError,
  distinctUntilChanged,
  EMPTY,
  filter,
  map,
  merge,
  startWith,
  Subject,
  switchMap,
  take,
  timer,
} from 'rxjs';
import type {
  PersonaRegistrada,
  TipoDocumento,
} from '../../../../shared/models/detalle-envio.model';
import type { Ciudad, RolPersona } from '../../models/registro-envio.model';
import { AdmisionService } from '../../services/admision.service';
import type { FormularioPersona } from '../../services/borrador-envio.service';
import {
  ciudadDisponible,
  documentoNumerico,
  documentoValido,
} from '../../validators/persona.validator';
import type { Opcion } from '../selector-opciones/models/opcion.model';
import { SelectorOpcionesComponent } from '../selector-opciones/selector-opciones.component';
import {
  ContenedorCampoDirective,
  ValidacionCampoDirective,
} from '../../../../shared/directives/validacion-campo/validacion-campo.directive';
import { EstadoCliente } from './enums/estado-cliente.enum';

type CampoPersona = keyof FormularioPersona['controls'];
type ControlPersona = FormularioPersona['controls'][CampoPersona];

/** Conserva los ceros iniciales y unifica los documentos alfanuméricos. */
function limpiarDocumento(tipo: TipoDocumento, valor: string) {
  return valor.replace(documentoNumerico(tipo) ? /\D/g : /[^a-zA-Z0-9]/g, '').toUpperCase();
}

@Component({
  selector: 'app-datos-persona',
  imports: [
    ReactiveFormsModule,
    ContenedorCampoDirective,
    ValidacionCampoDirective,
    LucideArrowRightLeft,
    LucideCircleCheck,
    LucidePencil,
    LucideSearch,
    LucideTriangleAlert,
    SelectorOpcionesComponent,
  ],
  host: {
    role: 'group',
    '[attr.aria-labelledby]': "'titulo-' + rol()",
    '[class.destinatario]': '!esOrigen()',
    '[id]': 'rol()',
  },
  templateUrl: './datos-persona.component.html',
  styleUrl: './datos-persona.component.css',
})
export class DatosPersonaComponent implements OnInit {
  protected readonly iconos = ICONOS;
  private readonly alSalirDocumento = new Subject<void>();
  private readonly reintentos = new Subject<void>();
  private readonly minimoBusqueda = 3;
  private readonly admision = inject(AdmisionService);
  private readonly destruir = inject(DestroyRef);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly inyector = inject(Injector);
  private readonly cambios = inject(ChangeDetectorRef);
  readonly estados = EstadoCliente;
  readonly estado = signal(EstadoCliente.Pendiente);
  readonly editable = computed(
    () => this.estado() === EstadoCliente.Nuevo || this.estado() === EstadoCliente.Editando,
  );
  readonly lectura = computed(
    () => this.estado() === EstadoCliente.Encontrado || this.estado() === EstadoCliente.Borrador,
  );
  readonly grupo = input.required<FormularioPersona>();
  readonly rol = input.required<RolPersona>();
  readonly ciudades = input.required<Ciudad[]>();
  readonly esOrigen = computed(() => this.rol() === REMITENTE);
  protected readonly longitudDireccion = LONGITUD_DIRECCION;
  protected readonly tiposDocumento = [
    { valor: TIPOS_DOCUMENTO.cc, nombre: 'Cédula de ciudadanía' },
    { valor: TIPOS_DOCUMENTO.ce, nombre: 'Cédula de extranjería' },
    { valor: TIPOS_DOCUMENTO.nit, nombre: TIPOS_DOCUMENTO.nit },
    { valor: TIPOS_DOCUMENTO.pasaporte, nombre: TIPOS_DOCUMENTO.pasaporte },
  ] as const satisfies readonly Opcion[];
  readonly intercambiar = output<void>();
  readonly opcionesCiudad = computed(() =>
    this.ciudades().map(({ idCiudad, nombre }) => ({ valor: idCiudad, nombre })),
  );
  private readonly datosCliente = [
    'primerNombre',
    'segundoNombre',
    'primerApellido',
    'segundoApellido',
    'telefono',
    'idCiudad',
    'direccion',
  ] as const satisfies readonly CampoPersona[];
  readonly campos = [
    'tipoDocumento',
    'documento',
    ...this.datosCliente,
  ] as const satisfies readonly CampoPersona[];

  /** Mantiene disponible la identificación mientras se consulta o confirma el resto de los datos. */
  protected estaBloqueado(control: ControlPersona) {
    const { tipoDocumento, documento } = this.grupo().controls;
    return control !== tipoDocumento && control !== documento && !this.editable();
  }

  /** Selecciona el teclado numérico para teléfonos y documentos que solo admiten dígitos. */
  protected esNumerico(control: ControlPersona) {
    const { telefono, documento, tipoDocumento } = this.grupo().controls;
    return (
      control === telefono || (control === documento && documentoNumerico(tipoDocumento.value))
    );
  }

  /** Advierte de una ciudad retirada del catálogo incluso si los datos siguen en lectura. */
  protected ciudadRetirada() {
    const idCiudad = this.grupo().controls.idCiudad.value;
    const ciudades = this.ciudades();
    return !!idCiudad && ciudades.length > 0 && !ciudadDisponible(ciudades, idCiudad);
  }

  /** Revalida el número con el tipo elegido antes de que el grupo inicie la consulta. */
  ngOnInit() {
    const { tipoDocumento, documento } = this.grupo().controls;
    tipoDocumento.valueChanges
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe(() => documento.updateValueAndValidity({ onlySelf: true }));
    this.observarDocumento();
  }

  /** Cancela la búsqueda anterior en cuanto cambia el tipo o el número de documento. */
  private observarDocumento() {
    const grupo = this.grupo();
    const { tipoDocumento, documento } = grupo.controls;
    grupo.events
      .pipe(
        filter((evento) => {
          if (!(evento instanceof ValueChangeEvent)) return false;
          if (evento.source === tipoDocumento || evento.source === grupo) return true;
          return (
            evento.source === documento &&
            documento.value === limpiarDocumento(tipoDocumento.value, documento.value)
          );
        }),
        map(({ source }) => ({
          tipo: tipoDocumento.value,
          numero: documento.value,
          conservar: source === grupo,
        })),
        startWith({ tipo: tipoDocumento.value, numero: documento.value, conservar: true }),
        distinctUntilChanged((a, b) => !b.conservar && a.tipo === b.tipo && a.numero === b.numero),
        switchMap((actual) => {
          this.estado.set(EstadoCliente.Pendiente);
          // Al volver a este paso o intercambiar personas, el borrador incluye sus correcciones.
          if (actual.conservar) {
            this.cambios.markForCheck();
            if (actual.numero && this.datosCliente.some((campo) => grupo.controls[campo].value)) {
              this.estado.set(grupo.valid ? EstadoCliente.Borrador : EstadoCliente.Editando);
              return EMPTY;
            }
          }
          for (const campo of this.datosCliente) {
            const control = grupo.controls[campo];
            if (control.value || control.dirty || control.touched) control.reset();
          }
          if (!documentoValido(actual.tipo, actual.numero)) return EMPTY;
          const corto = !actual.conservar && actual.numero.length < this.minimoBusqueda;
          if (corto) this.estado.set(EstadoCliente.DocumentoCorto);
          const inicio = merge(this.alSalirDocumento, corto ? EMPTY : timer(300)).pipe(take(1));
          return merge(inicio, this.reintentos).pipe(
            switchMap(() => this.consultarCliente(actual.tipo, actual.numero)),
          );
        }),
        takeUntilDestroyed(this.destruir),
      )
      .subscribe((cliente) => this.completar(cliente));
  }

  /** Mantiene los datos bloqueados si la consulta falla hasta que se elija cómo continuar. */
  private consultarCliente(tipo: TipoDocumento, numero: string) {
    this.estado.set(EstadoCliente.Pendiente);
    return this.admision.consultarCliente(tipo, numero).pipe(
      catchError(() => {
        this.estado.set(EstadoCliente.Error);
        return EMPTY;
      }),
    );
  }

  /** Repite la consulta con la identificación actual sin afectar a la otra persona. */
  reintentar() {
    if (this.estado() === EstadoCliente.Error) this.reintentos.next();
  }

  /** Habilita las correcciones de esta guía o el ingreso manual tras un fallo de consulta. */
  editarDatos() {
    if (!this.lectura() && this.estado() !== EstadoCliente.Error) return;
    this.estado.set(EstadoCliente.Editando);
    afterNextRender(
      () => {
        const [primerCampo] = this.datosCliente;
        const id = '#' + this.rol() + '-' + primerCampo;
        this.elemento.nativeElement.querySelector<HTMLInputElement>(id)?.focus();
      },
      { injector: this.inyector },
    );
  }

  /** Inicia la búsqueda pendiente sin esperar al temporizador cuando el operador deja el campo. */
  alSalirDelDocumento() {
    this.alSalirDocumento.next();
  }

  /** Evita consultar a otra persona si al pegar el documento se perderían caracteres. */
  pegarDocumento(evento: ClipboardEvent) {
    const { tipoDocumento, documento } = this.grupo().controls;
    const texto = evento.clipboardData?.getData('text/plain') ?? '';
    const campo = evento.target as HTMLInputElement;
    const propuesto =
      campo.value.slice(0, campo.selectionStart ?? 0) +
      texto +
      campo.value.slice(campo.selectionEnd ?? campo.value.length);
    if (documentoValido(tipoDocumento.value, propuesto)) return;
    evento.preventDefault();
    documento.setErrors({ ...documento.errors, pegadoInvalido: true });
  }

  /** Permite completar los datos si el registro recuperado no supera la validación actual. */
  private completar(cliente: PersonaRegistrada | null) {
    if (!cliente) {
      this.estado.set(EstadoCliente.Nuevo);
      return;
    }
    const grupo = this.grupo();
    for (const campo of this.datosCliente) {
      const control = grupo.controls[campo];
      if (control.pristine && !control.value) control.setValue(cliente[campo] ?? '');
    }
    this.estado.set(grupo.valid ? EstadoCliente.Encontrado : EstadoCliente.Editando);
  }

  /** Elimina los caracteres no permitidos según el campo y el tipo de documento. */
  filtrar(control: FormControl<string>, entrada: HTMLInputElement) {
    const { tipoDocumento, documento, telefono, direccion } = this.grupo().controls;
    const valor = entrada.value.normalize();
    let limpio: string;
    switch (control) {
      case documento:
        limpio = limpiarDocumento(tipoDocumento.value, valor);
        break;
      case telefono:
        limpio = valor.replace(/\D/g, '');
        break;
      case direccion:
        limpio = valor.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 #.,/°º-]/g, '');
        break;
      default:
        limpio = valor.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '');
    }
    if (limpio !== entrada.value) control.setValue(limpio);
  }
}
