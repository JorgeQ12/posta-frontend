import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { RUTAS } from '../../config/rutas.config';
import { SesionService } from '../services/sesion.service';
import { sesionGuard } from './sesion.guard';

describe('sesionGuard', () => {
  it.each([true, false])('decide la entrada tras recuperar la sesión (%s)', async (vigente) => {
    const recuperar = vi.fn().mockResolvedValue(vigente);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: SesionService, useValue: { recuperar } }],
    });
    const router = TestBed.inject(Router);
    const estado = router.routerState.snapshot;
    const resultado = await TestBed.runInInjectionContext(() => sesionGuard(estado.root, estado));
    expect(recuperar).toHaveBeenCalledOnce();
    if (vigente) expect(resultado).toBe(true);
    else expect(String(resultado)).toBe(RUTAS.ingreso);
  });
});
