import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { FormularioIngresoComponent } from './formulario-ingreso.component';

function preparar() {
  const fixture = TestBed.createComponent(FormularioIngresoComponent);
  fixture.componentRef.setInput('disponible', true);
  const ingresar = vi.fn();
  fixture.componentInstance.ingresar.subscribe(ingresar);
  fixture.detectChanges();
  const raiz: HTMLElement = fixture.nativeElement;
  function escribir(selector: string, valor: string) {
    const campo = raiz.querySelector<HTMLInputElement>(selector)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }
  function enviar() {
    raiz.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  }
  return { raiz, fixture, ingresar, escribir, enviar };
}

describe('FormularioIngresoComponent', () => {
  it('señala los campos incompletos y rechaza un usuario compuesto por espacios', () => {
    const { raiz, escribir, enviar, ingresar } = preparar();
    escribir('#usuario', '   ');
    enviar();
    expect(ingresar).not.toHaveBeenCalled();
    expect(raiz.querySelectorAll('input.invalido')).toHaveLength(2);
    expect(raiz.textContent).toContain('Escribe tu usuario.');
  });

  it('recorta únicamente el usuario y bloquea el envío durante una petición', () => {
    const { escribir, ingresar, enviar, fixture } = preparar();
    escribir('#usuario', '  ejemplo  ');
    escribir('#clave', ' ejemplo ');
    enviar();
    expect(ingresar).toHaveBeenCalledWith({ usuario: 'ejemplo', clave: ' ejemplo ' });
    fixture.componentRef.setInput('enviando', true);
    fixture.detectChanges();
    enviar();
    expect(ingresar).toHaveBeenCalledTimes(1);
  });

  it('muestra y oculta la contraseña sin enviar el formulario', () => {
    const { raiz, fixture, ingresar } = preparar();
    const alternar = raiz.querySelector<HTMLButtonElement>('button[type=button]')!;
    const campo = raiz.querySelector<HTMLInputElement>('#clave')!;
    expect(campo.type).toBe('password');
    for (const tipo of ['text', 'password']) {
      alternar.click();
      fixture.detectChanges();
      expect(campo.type).toBe(tipo);
    }
    expect(ingresar).not.toHaveBeenCalled();
  });
});
