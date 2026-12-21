import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { prepararDialogo } from '../../testing/dialogo.fixture';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  it('bloquea la cancelación y las acciones hasta que termina la operación', () => {
    const fixture = TestBed.createComponent(ModalComponent);
    fixture.componentRef.setInput('accion', 'Continuar');
    fixture.componentRef.setInput('bloqueado', true);
    const aceptar = vi.fn();
    const cerrado = vi.fn();
    fixture.componentInstance.aceptar.subscribe(aceptar);
    fixture.componentInstance.cerrado.subscribe(cerrado);
    const dialogo = prepararDialogo(fixture.nativeElement);
    fixture.detectChanges();
    const cancelar = new Event('cancel', { cancelable: true });
    dialogo.dispatchEvent(cancelar);
    expect(cancelar.defaultPrevented).toBe(true);
    expect(dialogo.querySelectorAll('button:disabled')).toHaveLength(3);
    fixture.componentRef.setInput('bloqueado', false);
    fixture.detectChanges();
    dialogo.querySelector<HTMLButtonElement>('.principal')!.click();
    expect(aceptar).toHaveBeenCalledOnce();
    expect(cerrado).not.toHaveBeenCalled();
    dialogo.querySelector<HTMLButtonElement>('.enlace')!.click();
    expect(cerrado).toHaveBeenCalledOnce();
  });
});
