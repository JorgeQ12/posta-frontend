import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ContextoShell } from 'posta-mf-contrato';
import { describe, expect, it, vi } from 'vitest';
import { AppComponent } from './app.component';
import { ACCESO } from './core/integracion-shell/tokens/acceso.token';
import { CONTEXTO_SHELL } from './core/integracion-shell/tokens/contexto-shell.token';

describe('AppComponent de Login', () => {
  it('espera la activación y refleja la ruta más reciente del Shell', () => {
    const ruta = signal<ContextoShell | null>(null);
    TestBed.configureTestingModule({
      providers: [
        { provide: CONTEXTO_SHELL, useValue: ruta },
        { provide: ACCESO, useValue: { ingresar: vi.fn() } },
      ],
    });
    const fixture = TestBed.createComponent(AppComponent);
    const raiz: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(raiz.querySelector('form')).toBeNull();
    const contexto = { mf: { id: 'posta-login-mf' }, rutaBase: '/ingreso' };
    ruta.set({ ...contexto, rutaActual: '/ingreso?expirada' });
    fixture.detectChanges();
    const formulario = raiz.querySelector('form');
    expect(formulario?.textContent).toContain('Tu sesión expiró');
    ruta.set({ ...contexto, rutaActual: '/ingreso' });
    fixture.detectChanges();
    expect(raiz.querySelector('form')).toBe(formulario);
    expect(formulario?.textContent).not.toContain('Tu sesión expiró');
  });

  it('conserva los campos en modo lectura cuando se abre fuera del portal', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const raiz: HTMLElement = fixture.nativeElement;
    expect(raiz.querySelectorAll('input[readonly]')).toHaveLength(2);
    expect(raiz.querySelector('button[type=submit]:disabled')).not.toBeNull();
    expect(raiz.textContent).toContain('abre el portal');
  });
});
