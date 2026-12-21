import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SelectorOpcionesComponent } from './selector-opciones.component';

describe('SelectorOpcionesComponent', () => {
  const scroll = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView');
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: vi.fn(),
    });
  });
  afterEach(() => {
    if (scroll) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', scroll);
    else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  });

  function preparar(busqueda = true) {
    const vista = TestBed.createComponent(SelectorOpcionesComponent);
    vista.componentRef.setInput('idCampo', 'ciudad');
    vista.componentRef.setInput('marcador', 'Selecciona');
    vista.componentRef.setInput('opciones', [
      { valor: '01', nombre: 'Cali' },
      { valor: '02', nombre: 'Bogotá' },
      { valor: '03', nombre: 'Medellín' },
    ]);
    if (busqueda) vista.componentRef.setInput('textoBusqueda', 'Buscar ciudad');
    const cambiar = vi.fn();
    const tocar = vi.fn();
    vista.componentInstance.registerOnChange(cambiar);
    vista.componentInstance.registerOnTouched(tocar);
    vista.detectChanges();
    const raiz: HTMLElement = vista.nativeElement;
    const boton = raiz.querySelector('button')!;
    function tecla(key: string, control: HTMLElement = boton) {
      const evento = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      control.dispatchEvent(evento);
      vista.detectChanges();
      return evento.defaultPrevented;
    }
    return { vista, raiz, boton, cambiar, tocar, tecla };
  }

  it('filtra sin tildes ni distinción de mayúsculas y se recupera de una búsqueda vacía', () => {
    const { vista, raiz, boton, cambiar, tecla } = preparar();
    boton.click();
    vista.detectChanges();
    const entrada = raiz.querySelector('input')!;
    const buscar = (valor: string) => {
      entrada.value = valor;
      entrada.dispatchEvent(new Event('input'));
      vista.detectChanges();
    };
    buscar('ninguna');
    expect(raiz.querySelector('app-estado-vacio')?.textContent).toContain('Sin resultados');
    tecla('ArrowDown', entrada);
    tecla('Enter', entrada);
    expect(cambiar).not.toHaveBeenCalled();
    expect(tecla(' ', entrada)).toBe(false);
    buscar('  BOGOTA ');
    expect(raiz.querySelectorAll('li')).toHaveLength(1);
    expect(tecla('Enter', entrada)).toBe(true);
    expect(cambiar).toHaveBeenCalledExactlyOnceWith('02');
    expect(boton.textContent).toContain('Bogotá');
    boton.click();
    vista.detectChanges();
    expect(raiz.querySelectorAll('li')).toHaveLength(3);
    raiz.querySelector<HTMLElement>('li.seleccionada')!.click();
    expect(cambiar).toHaveBeenCalledOnce();
  });

  it('recorre los extremos del listado y permite confirmar con espacio', () => {
    const { raiz, boton, cambiar, tecla } = preparar(false);
    vi.spyOn(boton, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, window.innerHeight - 40, 100, 30),
    );
    expect(tecla('a')).toBe(false);
    tecla('ArrowDown');
    expect(raiz.querySelector('.panel.arriba')).not.toBeNull();
    const activa = () => raiz.querySelector('li.activa')?.textContent?.trim();
    expect(activa()).toBe('Cali');
    tecla('ArrowUp');
    expect(activa()).toBe('Medellín');
    tecla('ArrowDown');
    expect(activa()).toBe('Cali');
    tecla('End');
    expect(activa()).toBe('Medellín');
    tecla('Home');
    expect(activa()).toBe('Cali');
    tecla('ArrowDown');
    tecla(' ');
    expect(cambiar).toHaveBeenCalledExactlyOnceWith('02');
    expect(raiz.querySelector('.panel')).toBeNull();
  });

  it('cierra sin elegir al cancelar, tabular o perder el foco del conjunto', () => {
    const { vista, raiz, boton, tocar, cambiar, tecla } = preparar(false);
    tecla('ArrowUp');
    expect(tecla('x')).toBe(false);
    expect(tecla('Escape')).toBe(true);
    expect(tocar).toHaveBeenCalled();
    tecla('ArrowDown');
    expect(tecla('Tab')).toBe(false);
    boton.click();
    vista.detectChanges();
    boton.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }),
    );
    vista.detectChanges();
    expect(raiz.querySelector('ul')).toBeNull();
    vista.componentRef.setInput('bloqueado', true);
    vista.detectChanges();
    tecla('ArrowDown');
    expect(raiz.querySelector('ul')).toBeNull();
    expect(cambiar).not.toHaveBeenCalled();
  });
});

it('SelectorOpcionesComponent refleja el valor recibido sin emitir cambios y respeta el bloqueo', () => {
  const vista = TestBed.createComponent(SelectorOpcionesComponent);
  vista.componentRef.setInput('idCampo', 'ciudad');
  vista.componentRef.setInput('marcador', 'Selecciona una ciudad');
  vista.componentRef.setInput('opciones', [{ valor: '02', nombre: 'Bogotá' }]);
  const cambiar = vi.fn();
  vista.componentInstance.registerOnChange(cambiar);
  vista.componentInstance.writeValue('02');
  vista.componentInstance.setDisabledState(true);
  vista.detectChanges();
  const boton: HTMLButtonElement = vista.nativeElement.querySelector('button');
  expect(boton.textContent).toContain('Bogotá');
  expect(boton.disabled).toBe(true);
  vista.componentInstance.setDisabledState(false);
  vista.componentInstance.writeValue(null);
  vista.detectChanges();
  expect(boton.disabled).toBe(false);
  expect(boton.textContent).toContain('Selecciona una ciudad');
  expect(cambiar).not.toHaveBeenCalled();
});
