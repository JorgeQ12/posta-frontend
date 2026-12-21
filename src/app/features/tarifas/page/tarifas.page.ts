import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideCheck, LucideCircleCheck, LucideInfo, LucidePencil } from '@lucide/angular';
import { finalize, type Subscription } from 'rxjs';

import { ICONOS } from '../../../shared/config/iconos.config';
import { FormularioTarifaComponent } from '../components/formulario-tarifa/formulario-tarifa.component';
import { ErrorTarifa } from '../enums/error-tarifa.enum';
import type { Tarifa } from '../models/tarifa.model';
import { TarifasService } from '../services/tarifas.service';

@Component({
  selector: 'app-tarifas',
  imports: [FormularioTarifaComponent, LucideCheck, LucideCircleCheck, LucideInfo, LucidePencil],
  templateUrl: './tarifas.page.html',
  styleUrl: './tarifas.page.css',
})
export class TarifasPage {
  protected readonly iconos = ICONOS;
  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');
  private readonly tarifas = inject(TarifasService);
  private readonly destruccion = inject(DestroyRef);
  private lectura?: Subscription;
  protected readonly ErrorTarifa = ErrorTarifa;
  protected readonly tarifa = signal<Tarifa | null | undefined>(undefined);
  protected readonly editando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly actualizada = signal(false);
  protected readonly error = signal<ErrorTarifa | null>(null);

  /** Respeta el borrador cuando otra pestaña publica una tarifa mientras se edita. */
  constructor() {
    this.tarifas.cambios$.pipe(takeUntilDestroyed()).subscribe((vigente) => {
      if (this.guardando() || vigente.idTarifa <= (this.tarifa()?.idTarifa ?? 0)) return;
      if (this.editando()) {
        this.error.set(ErrorTarifa.Conflicto);
        return;
      }
      this.lectura?.unsubscribe();
      this.error.set(null);
      this.actualizada.set(false);
      this.tarifa.set(vigente);
    });
    this.recargar();
  }

  /** Consulta la versión vigente y cancela cualquier lectura que haya quedado pendiente. */
  protected recargar() {
    this.lectura?.unsubscribe();
    this.tarifa.set(undefined);
    this.error.set(null);
    this.lectura = this.tarifas
      .vigente()
      .pipe(takeUntilDestroyed(this.destruccion))
      .subscribe({
        next: (tarifa) => this.tarifa.set(tarifa),
        error: (error: unknown) => {
          this.error.set(this.identificarError(error));
          this.tarifa.set(null);
        },
      });
  }

  /** Habilita la edición y retira el mensaje de la operación anterior. */
  protected editar() {
    this.actualizada.set(false);
    this.error.set(null);
    this.editando.set(true);
  }

  /** Descarta el borrador y consulta la tarifa vigente si otra persona la modificó. */
  protected cancelar() {
    if (this.guardando()) return;
    this.editando.set(false);
    if (this.error() === ErrorTarifa.Conflicto) this.recargar();
    else this.error.set(null);
  }

  /** Guarda la tarifa y muestra los valores vigentes devueltos por el servidor. */
  protected guardar(tarifa: Tarifa) {
    if (this.guardando()) return;
    this.error.set(null);
    this.guardando.set(true);
    this.tarifas
      .guardar(tarifa)
      .pipe(
        takeUntilDestroyed(this.destruccion),
        finalize(() => this.guardando.set(false)),
      )
      .subscribe({
        next: (actualizada) => {
          this.tarifa.set(actualizada);
          this.editando.set(false);
          this.actualizada.set(true);
          this.titulo().nativeElement.focus();
        },
        error: (error: unknown) => this.error.set(this.identificarError(error)),
      });
  }

  /** Distingue el acceso denegado, la edición simultánea y los datos rechazados. */
  private identificarError(error: unknown): ErrorTarifa {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case HttpStatusCode.Forbidden:
          return ErrorTarifa.AccesoDenegado;
        case HttpStatusCode.Conflict:
          return ErrorTarifa.Conflicto;
        case HttpStatusCode.BadRequest:
        case HttpStatusCode.UnprocessableEntity:
          return ErrorTarifa.DatosInvalidos;
      }
    }
    return ErrorTarifa.General;
  }
}
