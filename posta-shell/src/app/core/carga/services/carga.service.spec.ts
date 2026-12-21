import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { CargaService } from './carga.service';

describe('CargaService', () => {
  it('mantiene el indicador durante operaciones concurrentes y navegación', () => {
    const currentNavigation = signal<object | null>(null);
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { currentNavigation } }],
    });
    const carga = TestBed.inject(CargaService);
    const visita = new AbortController();
    const terminar = carga.iniciar(visita.signal);
    const otra = carga.iniciar();
    visita.abort();
    terminar();
    expect(carga.activa()).toBe(true);
    currentNavigation.set({});
    otra();
    expect(carga.activa()).toBe(true);
    currentNavigation.set(null);
    expect(carga.activa()).toBe(false);
    carga.iniciar(visita.signal);
    expect(carga.activa()).toBe(false);
  });
});
