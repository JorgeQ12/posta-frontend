import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { BorradorEnvioService } from '../../services/borrador-envio.service';
import { borrador, paquete, tarifa } from '../../testing/admision.fixture';
import { DatosPaqueteComponent } from './datos-paquete.component';

it('DatosPaqueteComponent señala excesos y delega el cambio de unidad sin editar el paquete', () => {
  TestBed.configureTestingModule({ providers: [BorradorEnvioService] });
  const grupo = TestBed.inject(BorradorEnvioService).formulario.controls.paquete;
  grupo.setValue(borrador.datos.paquete);
  const vista = TestBed.createComponent(DatosPaqueteComponent);
  vista.componentRef.setInput('grupo', grupo);
  vista.componentRef.setInput('paquete', paquete);
  vista.componentRef.setInput('tarifa', { ...tarifa, volumenMaximo: 0.09 });
  vista.componentRef.setInput('puedeLimpiar', false);
  const cambiar = vi.fn();
  vista.componentInstance.cambiarUnidad.subscribe(cambiar);
  vista.detectChanges();
  const raiz: HTMLElement = vista.nativeElement;
  expect(raiz.querySelector('.volumen.excede')).not.toBeNull();
  expect(raiz.querySelector<HTMLButtonElement>('.limpiar')?.disabled).toBe(true);
  raiz.querySelectorAll<HTMLButtonElement>('.unidades button')[1].click();
  expect(cambiar).toHaveBeenCalledWith('m');
  expect(grupo.getRawValue()).toEqual(borrador.datos.paquete);
  vista.componentRef.setInput('tarifa', tarifa);
  vista.detectChanges();
  expect(raiz.querySelector('.volumen.excede')).toBeNull();
});
