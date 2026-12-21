import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { cobro, paquete, tarifa } from '../../testing/admision.fixture';
import { DesgloseCobroComponent } from './desglose-cobro.component';

it('DesgloseCobroComponent sustituye los cargos estimados por el flete de la contrapropuesta', () => {
  const vista = TestBed.createComponent(DesgloseCobroComponent);
  vista.componentRef.setInput('tarifa', tarifa);
  vista.componentRef.setInput('cobro', cobro);
  vista.componentRef.setInput('peso', paquete.peso);
  vista.componentRef.setInput('enlaceTarifas', null);
  vista.detectChanges();
  const raiz: HTMLElement = vista.nativeElement;
  expect(raiz.textContent).toContain('Peso adicional');
  expect(raiz.textContent).toContain('1 kg');
  expect(raiz.querySelector('a')).toBeNull();
  vista.componentRef.setInput('cambioPrecio', true);
  vista.componentRef.setInput('enlaceTarifas', '/tarifas');
  vista.detectChanges();
  expect(raiz.textContent).not.toContain('Peso adicional');
  expect(raiz.querySelector('dt')?.textContent?.trim()).toBe('Flete');
  expect(raiz.querySelector('a')?.getAttribute('href')).toBe('/tarifas');
});
