import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appConfig } from '../../../../app.config';
import { ErrorTarifa } from '../../enums/tarifa.enum';
import { TARIFA_VIGENTE } from '../../testing/tarifa.fixture';
import { FormularioTarifaComponent } from './formulario-tarifa.component';

describe('FormularioTarifaComponent', () => {
  let fixture: ComponentFixture<FormularioTarifaComponent>;
  let raiz: HTMLElement;
  const guardar = vi.fn();

  beforeEach(() => {
    // El formulario desplaza el campo nuevo al entrar en pantalla. JSDOM no calcula posiciones.
    if (!HTMLInputElement.prototype.scrollIntoView) {
      HTMLInputElement.prototype.scrollIntoView = vi.fn();
      return () => {
        Reflect.deleteProperty(HTMLInputElement.prototype, 'scrollIntoView');
      };
    }
    return undefined;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    fixture = TestBed.createComponent(FormularioTarifaComponent);
    raiz = fixture.nativeElement;
    guardar.mockClear();
    fixture.componentInstance.guardar.subscribe(guardar);
    fixture.componentRef.setInput('tarifa', TARIFA_VIGENTE);
    fixture.componentRef.setInput('editando', true);
    fixture.componentRef.setInput('bloqueado', false);
    fixture.detectChanges();
  });

  function escribir(selector: string, texto: string) {
    const campo = raiz.querySelector<HTMLInputElement>(selector)!;
    campo.value = texto;
    campo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function enviar() {
    raiz.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  }

  it('impide dividir el tramo mientras el límite anterior esté incompleto', () => {
    escribir('#hasta-0', '');
    raiz.querySelector<HTMLButtonElement>('button.agregar')!.click();
    fixture.detectChanges();
    expect(raiz.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(raiz.textContent).toContain('Ingresa el límite en pesos');
    expect(guardar).not.toHaveBeenCalled();
  });

  it('recalcula las advertencias al cruzar dos rangos y deja guardar al corregirlos', () => {
    raiz.querySelector<HTMLButtonElement>('button.agregar')!.click();
    fixture.detectChanges();
    escribir('#hasta-1', '30000');
    enviar();
    expect(guardar).not.toHaveBeenCalled();
    expect(raiz.querySelector('#hasta-1')?.classList.contains('invalido')).toBe(true);
    escribir('#hasta-1', '50000');
    enviar();
    expect(guardar).toHaveBeenCalledOnce();
  });

  it('conserva un decimal pendiente al cambiar el error y solo emite una cifra completa', () => {
    escribir('#iva', '12,');
    fixture.componentRef.setInput('error', ErrorTarifa.DatosInvalidos);
    fixture.detectChanges();
    expect(raiz.querySelector<HTMLInputElement>('#iva')?.value).toBe('12,');

    enviar();
    expect(guardar).not.toHaveBeenCalled();
    expect(raiz.textContent).toContain('Corrige los campos marcados');
    escribir('#iva', '12,5');
    enviar();
    expect(guardar).toHaveBeenCalledExactlyOnceWith({ ...TARIFA_VIGENTE, porcentajeIva: 0.125 });
  });

  it('divide el tramo final en dos con la misma tasa y permite volver a unirlos', () => {
    raiz.querySelector<HTMLButtonElement>('button.agregar')!.click();
    fixture.detectChanges();
    expect(raiz.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(raiz.querySelector<HTMLInputElement>('#hasta-1')?.value).toBe('70.000');
    enviar();
    expect(guardar).toHaveBeenCalledWith({
      ...TARIFA_VIGENTE,
      recargos: [
        TARIFA_VIGENTE.recargos[0],
        { desde: 40000, hasta: 70000, tasa: 0.025 },
        { desde: 70000, hasta: 100000, tasa: 0.025 },
      ],
    });

    raiz.querySelectorAll<HTMLButtonElement>('button[title="Eliminar rango"]')[1].click();
    fixture.detectChanges();
    enviar();
    expect(guardar).toHaveBeenLastCalledWith(TARIFA_VIGENTE);
  });

  it('avisa si solo queda un peso para repartir y conserva los tramos existentes', () => {
    escribir('#valor-maximo', '40001');
    raiz.querySelector<HTMLButtonElement>('button.agregar')!.click();
    fixture.detectChanges();
    expect(raiz.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(raiz.textContent).toContain('Aumenta el máximo o reduce el límite anterior');
  });

  it('mantiene el borrador visible pero impide enviarlo durante un conflicto', () => {
    escribir('#precio-base', '9800');
    fixture.componentRef.setInput('error', ErrorTarifa.Conflicto);
    fixture.componentRef.setInput('bloqueado', true);
    fixture.detectChanges();

    expect(raiz.querySelector('fieldset')?.disabled).toBe(true);
    expect(raiz.querySelector<HTMLInputElement>('#precio-base')?.value).toBe('9.800');
    expect(raiz.textContent).toContain('La tarifa cambió mientras la editabas');
    enviar();
    expect(guardar).not.toHaveBeenCalled();
  });
});
