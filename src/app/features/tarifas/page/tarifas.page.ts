import { TARIFAS } from '../constants/tarifas.constants';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TarifasService } from '../../../shared/services/tarifas.service';
import { Tarifa } from '../../../shared/models/tarifa.model';
import { DetalleTarifaComponent } from '../components/detalle-tarifa/detalle-tarifa.component';
import { Subject, catchError, of, startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-tarifas',
  imports: [DetalleTarifaComponent],
  templateUrl: './tarifas.page.html',
  styleUrl: './tarifas.page.css',
})
export class TarifasPage {
  private readonly servicio = inject(TarifasService);
  protected readonly textos = TARIFAS;
  protected readonly tarifa = signal<Tarifa | null | undefined>(undefined);
  protected readonly recargar = new Subject<void>();

  /** Recarga las tarifas y descarta cualquier petición anterior pendiente. */
  constructor() {
    this.recargar
      .pipe(
        startWith(undefined),
        switchMap(() =>
          this.servicio.vigente().pipe(
            startWith(undefined),
            catchError(() => of(null)),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((tarifa) => this.tarifa.set(tarifa));
  }
}
