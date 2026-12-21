import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { EstadoMf } from '../../../../core/microfrontends/ciclo-de-vida/enums/estado-mf.enum';
import { OrquestadorMfService } from '../../../../core/microfrontends/ciclo-de-vida/services/orquestador-mf.service';
import { ContenedorMfComponent } from '../contenedor-mf.component';

/** Aísla la composición del contenedor sin descargar módulos federados. */
export function prepararContenedor() {
  const orquestador = {
    estado: signal(EstadoMf.Cargando),
    abrir: vi.fn(),
    puedeSalir: vi.fn().mockReturnValue(true),
  };
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  TestBed.overrideComponent(ContenedorMfComponent, {
    set: { providers: [{ provide: OrquestadorMfService, useValue: orquestador }] },
  });
  return orquestador;
}
