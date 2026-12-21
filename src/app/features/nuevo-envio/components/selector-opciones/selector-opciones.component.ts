import {
  afterNextRender,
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

/** Permite buscar por nombre sin tener que escribir tildes ni mayúsculas. */
function normalizar(nombre: string) {
  return nombre.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

@Component({
  selector: 'app-selector-opciones',
  imports: [EstadoVacioComponent, LucideChevronDown, LucideSearch, LucideCheck],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectorOpcionesComponent),
      multi: true,
    },
  ],
  host: { '(focusout)': 'alSalir($event)' },
  templateUrl: './selector-opciones.component.html',
  styleUrl: './selector-opciones.component.css',
})
export class SelectorOpcionesComponent implements ControlValueAccessor {
  private readonly inyector = inject(Injector);
  private readonly boton = viewChild.required<ElementRef<HTMLButtonElement>>('boton');
  private readonly buscador = viewChild<ElementRef<HTMLInputElement>>('buscador');
  private readonly lista = viewChild<ElementRef<HTMLUListElement>>('lista');
  private readonly elementos = viewChildren<ElementRef<HTMLElement>>('opcion');
  readonly idCampo = input.required<string>();
  readonly opciones = input.required<readonly Opcion[]>();
  readonly textoBusqueda = input<string>();
  readonly mensajeSinResultados = input<string>();
  readonly marcador = input.required<string>();
  readonly bloqueado = input(false);
  private readonly deshabilitadoPorFormulario = signal(false);
  protected readonly deshabilitado = computed(
    () => this.bloqueado() || this.deshabilitadoPorFormulario() || !this.opciones().length,
  );
  protected readonly valor = signal<string | null>(null);
  private cambiar: (valor: string) => void = () => {};
  private tocar: () => void = () => {};

  readonly abierto = signal(false);
  readonly arriba = signal(false);
  readonly filtro = signal('');
  readonly indice = signal(0);
  readonly seleccionada = computed(() => this.opciones().find((o) => o.valor === this.valor()));
  readonly opcionActiva = computed(() =>
    this.resultados().length ? this.idCampo() + '-' + this.indice() : null,
  );
  readonly resultados = computed(() => {
    const texto = normalizar(this.filtro());
    return texto
      ? this.opciones().filter((o) => normalizar(o.nombre).includes(texto))
      : this.opciones();
  });

  /** Refleja la opción cargada por el formulario sin notificar una edición del usuario. */
  writeValue(valor: string | null) {
    this.valor.set(valor);
    this.abierto.set(false);
  }

  /** Conecta la selección con el valor del control reactivo. */
  registerOnChange(cambiar: (valor: string) => void) {
    this.cambiar = cambiar;
  }

  /** Registra la notificación de salida del selector. */
  registerOnTouched(tocar: () => void) {
    this.tocar = tocar;
  }

  /** Respeta el estado del formulario y el bloqueo temporal de la pantalla. */
  setDisabledState(deshabilitado: boolean) {
    this.deshabilitadoPorFormulario.set(deshabilitado);
    if (deshabilitado) this.abierto.set(false);
  }

  /** Abre la lista en el lado con más espacio y enfoca el buscador si lo hay. */
  abrir() {
    if (this.deshabilitado()) return;
    const rect = this.boton().nativeElement.getBoundingClientRect();
    const debajo = window.innerHeight - rect.bottom;
    const alto = this.textoBusqueda() ? 270 : 190;
    this.arriba.set(debajo < alto && rect.top > debajo);
    this.filtro.set('');
    this.indice.set(
      Math.max(
        0,
        this.opciones().findIndex((o) => o.valor === this.valor()),
      ),
    );
    this.abierto.set(true);
    afterNextRender(
      () => {
        const destino = this.buscador() ?? this.lista();
        destino?.nativeElement.focus({ preventScroll: true });
        this.mostrarOpcion();
      },
      { injector: this.inyector },
    );
  }

  /** Filtra el catálogo local y propone el primer resultado sin cambiar la selección. */
  buscar(texto: string) {
    this.filtro.set(texto);
    this.indice.set(0);
    afterNextRender(() => this.mostrarOpcion(), { injector: this.inyector });
  }

  /** Desplaza la opción activa mediante las flechas sin salir de la lista. */
  mover(paso: number) {
    const cantidad = this.resultados().length;
    if (!cantidad) return;
    this.irA((this.indice() + paso + cantidad) % cantidad);
  }

  /** Destaca una opción visible al navegar por teclado, sin cambiar la selección. */
  irA(indice: number) {
    if (!this.resultados()[indice]) return;
    this.indice.set(indice);
    this.mostrarOpcion();
  }

  /** Mantiene visible el resultado seleccionado al navegar con el teclado. */
  private mostrarOpcion() {
    this.elementos()[this.indice()]?.nativeElement.scrollIntoView({ block: 'nearest' });
  }

  /** Confirma una opción de la lista y devuelve el foco al selector. */
  elegir(opcion: Opcion | undefined) {
    if (this.deshabilitado() || !opcion) return;
    if (opcion.valor !== this.valor()) {
      this.valor.set(opcion.valor);
      this.cambiar(opcion.valor);
    }
    this.cerrar();
  }

  /** Descarta el filtro al cancelar y conserva la selección anterior. */
  cerrar() {
    this.abierto.set(false);
    this.boton().nativeElement.focus({ preventScroll: true });
    this.tocar();
  }

  /** Cierra el panel cuando el foco se mueve a otro campo del formulario. */
  alSalir(evento: FocusEvent) {
    const contenedor = evento.currentTarget as HTMLElement;
    if (contenedor.contains(evento.relatedTarget as Node | null)) return;
    this.abierto.set(false);
    this.tocar();
  }
}
