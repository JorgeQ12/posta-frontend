import { ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { DialogoContenidoDirective } from './dialogo-contenido.directive';

it('DialogoContenidoDirective abre el comprobante tras el renderizado y lo cierra al desmontar', () => {
  const dialogo = { showModal: vi.fn(), close: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      DialogoContenidoDirective,
      { provide: ElementRef, useValue: new ElementRef(dialogo) },
    ],
  });
  TestBed.inject(DialogoContenidoDirective);
  expect(dialogo.showModal).not.toHaveBeenCalled();
  TestBed.tick();
  expect(dialogo.showModal).toHaveBeenCalledTimes(1);
  TestBed.resetTestingModule();
  expect(dialogo.close).toHaveBeenCalledTimes(1);
});
