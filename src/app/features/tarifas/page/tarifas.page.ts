import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucidePencil } from '@lucide/angular';
import { Subject, catchError, finalize, of, startWith, switchMap } from 'rxjs';

import { Tarifa } from '../../../shared/models/tarifa.model';
import { TarifasService } from '../../../shared/services/tarifas.service';
import { DetalleTarifaComponent } from '../components/detalle-tarifa/detalle-tarifa.component';
import { EditorTarifaComponent } from '../components/editor-tarifa/editor-tarifa.component';
import { ErrorTarifa } from '../constants/tarifas.constants';

@Component({
  selector: 'app-tarifas',
  imports: [DetalleTarifaComponent, EditorTarifaComponent, LucidePencil],
  templateUrl: './tarifas.page.html',
  styleUrl: './tarifas.page.css',
})
export class TarifasPage {
  private readonly servicio = inject(TarifasService);
  private readonly destruccion = inject(DestroyRef);
  protected readonly ErrorTarifa = ErrorTarifa;
  protected readonly tarifa = signal<Tarifa | null | undefined>(undefined);
  protected readonly recargar = new Subject<void>();
  protected readonly editando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly actualizada = signal(false);
  protected readonly error = signal<ErrorTarifa | null>(null);

  /** Recarga las tarifas y descarta cualquier petición anterior pendiente. */
  constructor() {
    this.recargar
      .pipe(
        startWith(undefined),
        switchMap(() =>
          this.servicio.vigente().pipe(
            startWith(undefined),
            catchError((error: unknown) => {
              this.error.set(this.identificarError(error));
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((tarifa) => {
        if (tarifa && (tarifa.idTarifa ?? 0) < (this.tarifa()?.idTarifa ?? 0)) return;
        this.tarifa.set(tarifa);
      });

    this.servicio.cambios$.pipe(takeUntilDestroyed()).subscribe((vigente) => {
      if (this.guardando() || (vigente.idTarifa ?? 0) <= (this.tarifa()?.idTarifa ?? 0)) return;
      if (this.editando()) {
        this.error.set(ErrorTarifa.Conflicto);
        return;
      }
      this.actualizada.set(false);
      this.tarifa.set(vigente);
    });
  }

  /** Abre el editor con los valores vigentes y retira los avisos anteriores. */
  protected editar() {
    this.actualizada.set(false);
    this.error.set(null);
    this.editando.set(true);
  }

  /** Descarta el borrador y consulta la tarifa vigente si otra persona la modificó. */
  protected cancelar() {
    if (this.guardando()) return;
    this.editando.set(false);
    if (this.error() === ErrorTarifa.Conflicto) this.recargar.next();
    else this.error.set(null);
  }

  /** Publica la tarifa y sustituye el detalle y sus ejemplos por la versión del servidor. */
  protected guardar(tarifa: Tarifa) {
    if (this.guardando()) return;
    this.error.set(null);
    this.guardando.set(true);
    this.servicio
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
