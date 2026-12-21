import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { SesionService } from '../../../autenticacion/services/sesion.service';
import { sesionVigente } from '../../../autenticacion/testing/sesion.fixture';
import { salidaMfGuard } from './salida-mf.guard';

describe('salidaMfGuard', () => {
  it('respeta el bloqueo del MF únicamente mientras haya una cuenta activa', () => {
    const sesion = vi.fn().mockReturnValue(sesionVigente());
    const pagina = { puedeSalir: vi.fn().mockReturnValue(false) };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: SesionService, useValue: { sesion } }],
    });
    const estado = TestBed.inject(Router).routerState.snapshot;
    const salir = () =>
      TestBed.runInInjectionContext(() => salidaMfGuard(pagina, estado.root, estado, estado));
    expect(salir()).toBe(false);
    sesion.mockReturnValue(null);
    expect(salir()).toBe(true);
    expect(pagina.puedeSalir).toHaveBeenCalledOnce();
  });
});
