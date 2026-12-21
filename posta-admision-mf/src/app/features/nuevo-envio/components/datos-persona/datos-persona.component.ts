import {
  afterNextRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  type OnInit,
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
import { merge, type Observable, of, Subject, type Subscription, switchMap, take, timer } from 'rxjs';
import { ICONOS } from '../../../../shared/config/iconos.config';
import {
  ContenedorCampoDirective,
  ValidacionCampoDirective,
} from '../../../../shared/directives/validacion-campo/validacion-campo.directive';
import {
  CAMPOS_CONTACTO,
  DOCUMENTOS,
  LONGITUD_DIRECCION,
  ROLES_PERSONA,
} from '../../constants/nuevo-envio.constants';
import type { Ciudad, PersonaRegistrada, TipoDocumento } from '../../models/admision-api.model';
import type { FormularioPersona, RolPersona } from '../../models/nuevo-envio.model';
import { AdmisionService } from '../../services/admision.service';
import {
  ciudadDisponible,
  documentoNumerico,
  documentoValido,
} from '../../validators/persona.validator';
import { SelectorOpcionesComponent } from '../selector-opciones/selector-opciones.component';
import { EstadoCliente } from './enums/estado-cliente.enum';

const ESPERA_CLIENTE_MS = 300;
const MINIMO_BUSQUEDA_AUTOMATICA = 3;

function normalizar(tipo: TipoDocumento, documento: string): string {
  return documento.replace(documentoNumerico(tipo) ? /\D/g : /[^a-zA-Z0-9]/g, '').toUpperCase();
}

/** Gestiona una identificación a la vez y conserva los datos editados al volver de revisión. */
@Component({
  selector: 'app-datos-persona',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './datos-persona.component.html',
  styleUrl: './datos-persona.component.css',
  imports: [
    ReactiveFormsModule,
    ContenedorCampoDirective,
    ValidacionCampoDirective,
    SelectorOpcionesComponent,
    LucideArrowRightLeft,
    LucideCircleCheck,
    LucidePencil,
    LucideSearch,
    LucideTriangleAlert,
  ],
  host: {
    '[class.destinatario]': '!esOrigen()',
  },
})
export class DatosPersonaComponent implements OnInit {
  private readonly api = inject(AdmisionService);
  private readonly fin = inject(DestroyRef);
  private readonly inyector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly cambios = inject(ChangeDetectorRef);
  private readonly salida = new Subject<void>();
  private consulta?: Subscription;
  private identificacion?: string;

  readonly rol = input.required<RolPersona>();
  readonly grupo = input.required<FormularioPersona>();
  readonly ciudades = input.required<readonly Ciudad[]>();
  readonly intercambiar = output<void>();

  protected readonly iconos = ICONOS;
  protected readonly tiposDocumento = DOCUMENTOS;
  protected readonly longitudDireccion = LONGITUD_DIRECCION;
  protected readonly campos = ['tipoDocumento', 'documento', ...CAMPOS_CONTACTO] as const;
  protected readonly esOrigen = computed(() => this.rol() === ROLES_PERSONA[0]);
  protected readonly opcionesCiudad = computed(() =>
    this.ciudades().map(({ idCiudad, nombre }) => ({ valor: idCiudad, nombre })),
  );
  protected readonly estados = EstadoCliente;
  protected readonly estado = signal(EstadoCliente.Pendiente);
  protected readonly lectura = computed(
    () => this.estado() === EstadoCliente.Encontrado || this.estado() === EstadoCliente.Borrador,
  );

  /** Distingue el intercambio de grupos completos de una edición del documento. */
  ngOnInit(): void {
    const grupo = this.grupo();
    const { tipoDocumento, documento } = grupo.controls;
    tipoDocumento.valueChanges.pipe(takeUntilDestroyed(this.fin)).subscribe(() => {
      documento.updateValueAndValidity({ onlySelf: true });
    });

    grupo.events.pipe(takeUntilDestroyed(this.fin)).subscribe((evento) => {
      if (!(evento instanceof ValueChangeEvent)) {
        return;
      }
      if (evento.source === grupo || evento.source === tipoDocumento) {
        this.identificar(evento.source === grupo);
      } else if (
        evento.source === documento &&
        documento.value === normalizar(tipoDocumento.value, documento.value)
      ) {
        this.identificar(false);
      }
    });
    this.identificar(true);
  }

  private identificar(conservar: boolean): void {
    const grupo = this.grupo();
    const { tipoDocumento, documento } = grupo.controls;
    const tipo = tipoDocumento.value;
    const numero = documento.value;
    const clave = tipo + ':' + numero;
    if (!conservar && clave === this.identificacion) {
      return;
    }
    this.consulta?.unsubscribe();
    this.identificacion = clave;
    this.cambios.markForCheck();
    if (conservar && numero && CAMPOS_CONTACTO.some((campo) => grupo.controls[campo].value)) {
      this.estado.set(grupo.valid ? EstadoCliente.Borrador : EstadoCliente.Editando);
      return;
    }

    for (const campo of CAMPOS_CONTACTO) {
      grupo.controls[campo].reset();
    }
    if (!documentoValido(tipo, numero)) {
      this.estado.set(EstadoCliente.Pendiente);
      return;
    }
    const corto = !conservar && numero.length < MINIMO_BUSQUEDA_AUTOMATICA;
    this.estado.set(corto ? EstadoCliente.DocumentoCorto : EstadoCliente.Pendiente);
    const inicio = corto ? this.salida : merge(this.salida, timer(ESPERA_CLIENTE_MS));
    this.consultar(tipo, numero, inicio);
  }

  private consultar(tipo: TipoDocumento, numero: string, inicio: Observable<unknown>): void {
    this.consulta = inicio
      .pipe(
        take(1),
        switchMap(() => {
          this.estado.set(EstadoCliente.Pendiente);
          return this.api.consultarCliente(tipo, numero);
        }),
        takeUntilDestroyed(this.fin),
      )
      .subscribe({
        next: (cliente) => this.completar(cliente),
        error: () => this.estado.set(EstadoCliente.Error),
      });
  }

  private completar(cliente: PersonaRegistrada | null): void {
    if (!cliente) {
      this.estado.set(EstadoCliente.Nuevo);
      return;
    }
    const grupo = this.grupo();
    for (const campo of CAMPOS_CONTACTO) {
      const control = grupo.controls[campo];
      if (control.pristine && !control.value) {
        control.setValue(cliente[campo] ?? '');
      }
    }
    this.estado.set(grupo.valid ? EstadoCliente.Encontrado : EstadoCliente.Editando);
  }

  protected estaBloqueado(control: FormControl<string>): boolean {
    const { tipoDocumento, documento } = this.grupo().controls;
    return (
      control !== tipoDocumento &&
      control !== documento &&
      this.estado() !== EstadoCliente.Editando &&
      this.estado() !== EstadoCliente.Nuevo
    );
  }

  protected esNumerico(control: FormControl<string>): boolean {
    const { tipoDocumento, documento, telefono } = this.grupo().controls;
    return (
      control === telefono || (control === documento && documentoNumerico(tipoDocumento.value))
    );
  }

  protected ciudadRetirada(): boolean {
    const id = this.grupo().controls.idCiudad.value;
    return !!id && !!this.ciudades().length && !ciudadDisponible(this.ciudades(), id);
  }

  protected alSalirDelDocumento(): void {
    this.salida.next();
  }

  protected reintentar(): void {
    if (this.estado() === EstadoCliente.Error) {
      const { tipoDocumento, documento } = this.grupo().controls;
      this.consultar(tipoDocumento.value, documento.value, of(null));
    }
  }

  protected editarDatos(): void {
    if (this.lectura() || this.estado() === EstadoCliente.Error) {
      this.estado.set(EstadoCliente.Editando);
      afterNextRender(
        () => {
          const selector = '#' + this.rol() + '-primerNombre';
          this.elemento.nativeElement.querySelector<HTMLInputElement>(selector)?.focus();
        },
        { injector: this.inyector },
      );
    }
  }

  /** Rechaza el pegado completo para evitar buscar el documento de otra persona. */
  protected pegarDocumento(evento: ClipboardEvent): void {
    const { tipoDocumento, documento } = this.grupo().controls;
    const entrada = evento.target as HTMLInputElement;
    const texto = evento.clipboardData?.getData('text/plain') ?? '';
    const valor =
      entrada.value.slice(0, entrada.selectionStart ?? 0) +
      texto +
      entrada.value.slice(entrada.selectionEnd ?? entrada.value.length);
    if (!documentoValido(tipoDocumento.value, valor)) {
      evento.preventDefault();
      documento.setErrors({ ...documento.errors, pegadoInvalido: true });
    }
  }

  protected filtrar(control: FormControl<string>, entrada: HTMLInputElement): void {
    const { tipoDocumento, documento, telefono, direccion } = this.grupo().controls;
    const texto = entrada.value.normalize();
    let valor: string;
    if (control === documento) {
      valor = normalizar(tipoDocumento.value, texto);
    } else if (control === telefono) {
      valor = texto.replace(/\D/g, '');
    } else if (control === direccion) {
      valor = texto.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 #.,/°º-]/g, '');
    } else {
      valor = texto.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '');
    }
    if (entrada.value !== valor) {
      control.setValue(valor);
    }
  }
}
