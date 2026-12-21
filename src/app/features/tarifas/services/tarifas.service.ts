import { HttpClient } from '@angular/common/http';
import { DestroyRef, inject, Injectable } from '@angular/core';
import { Subject, tap } from 'rxjs';
import { ENDPOINTS_TARIFAS } from '../config/tarifas.endpoints';
import type { Tarifa } from '../models/tarifa.model';

@Injectable({ providedIn: 'root' })
export class TarifasService {
  private readonly http = inject(HttpClient);
  private readonly cambios = new Subject<Tarifa>();
  readonly cambios$ = this.cambios.asObservable();
  private readonly canal =
    typeof BroadcastChannel === 'undefined'
      ? null
      : new BroadcastChannel(ENDPOINTS_TARIFAS.vigente);

  /** Recibe las tarifas guardadas en otras pestañas del mismo navegador. */
  constructor() {
    if (this.canal) {
      this.canal.onmessage = ({ data }: MessageEvent<Tarifa>) => this.cambios.next(data);
      inject(DestroyRef).onDestroy(() => this.canal?.close());
    }
  }

  /** Obtiene los parámetros actuales para estimar precios y comprobar topes. */
  vigente() {
    return this.http.get<Tarifa>(ENDPOINTS_TARIFAS.vigente);
  }

  /** Guarda la tarifa y comunica la versión confirmada a esta pestaña y a las demás. */
  guardar(tarifa: Tarifa) {
    return this.http.put<Tarifa>(ENDPOINTS_TARIFAS.vigente, tarifa).pipe(
      tap((vigente) => {
        this.cambios.next(vigente);
        this.canal?.postMessage(vigente);
      }),
    );
  }
}
