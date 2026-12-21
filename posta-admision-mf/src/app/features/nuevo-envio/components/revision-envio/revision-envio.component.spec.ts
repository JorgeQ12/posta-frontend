import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { ciudades, envio } from '../../testing/admision.fixture';
import { RevisionEnvioComponent } from './revision-envio.component';

it('RevisionEnvioComponent muestra el trayecto y permite editar el grupo correspondiente', () => {
  const vista = TestBed.createComponent(RevisionEnvioComponent);
  vista.componentRef.setInput('datos', envio);
  vista.componentRef.setInput('ciudades', ciudades);
  vista.componentRef.setInput('unidad', 'cm');
  const persona = vi.fn();
  const paquete = vi.fn();
  vista.componentInstance.editarPersona.subscribe(persona);
  vista.componentInstance.editarPaquete.subscribe(paquete);
  vista.detectChanges();
  const raiz: HTMLElement = vista.nativeElement;
  const trayecto = Array.from(
    raiz.querySelectorAll('.trayecto strong'),
    (nodo) => nodo.textContent,
  );
  expect(trayecto).toEqual(['Cali', 'Bogotá']);
  expect(raiz.querySelector('.paquete')?.textContent).toMatch(/50\s*×\s*50\s*×\s*40 cm/);
  raiz.querySelectorAll<HTMLButtonElement>('.personas button')[1].click();
  raiz.querySelector<HTMLButtonElement>('.paquete button')!.click();
  expect(persona).toHaveBeenCalledWith('destinatario');
  expect(paquete).toHaveBeenCalledTimes(1);
});
