import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideChevronDown, LucideSearch } from '@lucide/angular';
import { EstadoVacioComponent } from '../../../../shared/components/estado-vacio/estado-vacio.component';
import type { Opcion } from './models/opcion.model';

function normalizar(texto: string): string {
  return texto.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Lista de documentos o ciudades con filtro opcional sin tildes. */
@Component({
  selector: 'app-selector-opciones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EstadoVacioComponent, LucideCheck, LucideSearch, LucideChevronDown],
  templateUrl: './selector-opciones.component.html',
  styleUrl: './selector-opciones.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectorOpcionesComponent),
      multi: true,
    },
  ],
  host: {
    '(focusout)': 'salir($event)',
    '(keydown)': 'manejarTecla($event)',
  },
})
export class SelectorOpcionesComponent implements ControlValueAccessor {
  private readonly inyector = inject(Injector);
  private readonly boton = viewChild.required<ElementRef<HTMLButtonElement>>('boton');
  private readonly buscador = viewChild<ElementRef<HTMLInputElement>>('buscador');
  private readonly elementos = viewChildren<ElementRef<HTMLElement>>('opcion');

  readonly idCampo = input.required<string>();
  readonly opciones = input.required<readonly Opcion[]>();
  readonly marcador = input.required<string>();
  readonly bloqueado = input(false);
  readonly textoBusqueda = input<string>();
  readonly mensajeSinResultados = input<string>();
  private readonly inactivo = signal(false);
  private readonly filtro = signal('');
  protected readonly valor = signal<string | null>(null);
  protected readonly abierto = signal(false);
  protected readonly arriba = signal(false);
  protected readonly indice = signal(0);
  protected readonly deshabilitado = computed(
    () => this.inactivo() || this.bloqueado() || !this.opciones().length,
  );
  private readonly indiceSeleccionado = computed(() =>
    this.opciones().findIndex(({ valor }) => valor === this.valor()),
  );
  protected readonly seleccionada = computed<Opcion | undefined>(
    () => this.opciones()[this.indiceSeleccionado()],
  );
  protected readonly resultados = computed(() => {
    const filtro = normalizar(this.filtro());
    if (!filtro) return this.opciones();
    return this.opciones().filter(({ nombre }) => normalizar(nombre).includes(filtro));
  });
  private cambiar: (valor: string) => void = () => {};
  private tocar: () => void = () => {};

  /** Refleja una carga del formulario sin marcar edición. */
  writeValue(valor: string | null): void {
    this.valor.set(valor);
    this.abierto.set(false);
  }

  /** Comunica solo selecciones confirmadas. */
  registerOnChange(cambiar: (valor: string) => void): void {
    this.cambiar = cambiar;
  }

  /** Vincula la salida del selector al estado de interacción del control. */
  registerOnTouched(tocar: () => void): void {
    this.tocar = tocar;
  }

  /** Cierra la lista si se bloquea el formulario. */
  setDisabledState(inactivo: boolean): void {
    this.inactivo.set(inactivo);
    if (inactivo) {
      this.abierto.set(false);
    }
  }

  protected abrir(): void {
    if (this.deshabilitado()) {
      return;
    }
    const { bottom, top } = this.boton().nativeElement.getBoundingClientRect();
    const espacio = window.innerHeight - bottom;
    this.arriba.set(espacio < (this.textoBusqueda() ? 270 : 190) && espacio < top);
    this.filtro.set('');
    this.indice.set(Math.max(0, this.indiceSeleccionado()));
    this.abierto.set(true);
    afterNextRender(
      () => {
        this.buscador()?.nativeElement.focus({ preventScroll: true });
        this.irA(this.indice());
      },
      { injector: this.inyector },
    );
  }

  protected buscar(texto: string): void {
    this.filtro.set(texto);
    this.indice.set(0);
    afterNextRender(() => this.irA(0), { injector: this.inyector });
  }

  /** El botón y el buscador comparten los controles de la lista desplegada. */
  protected manejarTecla(evento: KeyboardEvent): void {
    const tecla = evento.key;
    if (!this.abierto()) {
      if (tecla === 'ArrowDown' || tecla === 'ArrowUp') {
        evento.preventDefault();
        this.abrir();
      }
      return;
    }

    switch (tecla) {
      case 'ArrowDown':
      case 'ArrowUp':
        this.mover(tecla === 'ArrowDown' ? 1 : -1);
        break;
      case 'Home':
      case 'End':
        this.irA(tecla === 'Home' ? 0 : this.resultados().length - 1);
        break;
      case 'Enter':
      case ' ':
        if (tecla === ' ' && evento.target !== this.boton().nativeElement) {
          return;
        }
        this.elegir(this.resultados()[this.indice()]);
        break;
      case 'Escape':
        this.cerrar();
        break;
      case 'Tab':
        this.cerrar();
        return;
      default:
        return;
    }
    evento.preventDefault();
  }

  private mover(paso: number): void {
    const cantidad = this.resultados().length;
    if (cantidad > 0) {
      this.irA((this.indice() + paso + cantidad) % cantidad);
    }
  }

  private irA(indice: number): void {
    if (this.resultados()[indice]) {
      this.indice.set(indice);
      this.elementos()[indice]?.nativeElement.scrollIntoView({ block: 'nearest' });
    }
  }

  protected elegir(opcion?: Opcion): void {
    if (opcion && !this.deshabilitado()) {
      if (opcion.valor !== this.valor()) {
        this.valor.set(opcion.valor);
        this.cambiar(opcion.valor);
      }
      this.cerrar();
    }
  }

  protected cerrar(): void {
    this.abierto.set(false);
    this.boton().nativeElement.focus({ preventScroll: true });
    this.tocar();
  }

  protected salir(evento: FocusEvent): void {
    const selector = evento.currentTarget as HTMLElement;
    if (!selector.contains(evento.relatedTarget as Node | null)) {
      this.abierto.set(false);
      this.tocar();
    }
  }
}
