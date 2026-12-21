import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ResultadoIngreso, type ServicioAcceso } from 'posta-mf-contrato';
import { describe, expect, it, vi } from 'vitest';
import { ACCESO } from '../../../../core/integracion-shell/tokens/acceso.token';
import { FormularioIngresoComponent } from '../../components/formulario-ingreso/formulario-ingreso.component';
import { AccesoPageComponent } from './acceso-page.component';

const datos = { usuario: 'ejemplo', clave: 'ejemplo' };

function preparar() {
  const ingresar = vi.fn<ServicioAcceso['ingresar']>();
  TestBed.configureTestingModule({ providers: [{ provide: ACCESO, useValue: { ingresar } }] });
  const fixture = TestBed.createComponent(AccesoPageComponent);
  fixture.componentRef.setInput('ruta', '/ingreso');
  fixture.detectChanges();
  const formulario = fixture.debugElement
    .query(By.directive(FormularioIngresoComponent))
    .injector.get(FormularioIngresoComponent);
  return { fixture, formulario, ingresar };
}

describe('AccesoPageComponent', () => {
  it('restablece el formulario después de un rechazo inesperado y permite reintentar', async () => {
    const { fixture, formulario, ingresar } = preparar();
    ingresar.mockRejectedValueOnce(new Error('Petición interrumpida'));
    formulario.ingresar.emit(datos);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(formulario.error()).toContain('No fue posible iniciar sesión');
    expect(formulario.enviando()).toBe(false);
    ingresar.mockResolvedValueOnce(ResultadoIngreso.Aceptado);
    formulario.ingresar.emit(datos);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(ingresar).toHaveBeenCalledTimes(2);
    expect(formulario.error()).toBeNull();
  });

  it.each([
    [ResultadoIngreso.Credenciales, 'Revisa tu usuario'],
    [ResultadoIngreso.Origen, 'no reconoce el origen'],
    [ResultadoIngreso.Incompleta, 'recuperar tu sesión'],
    [ResultadoIngreso.Error, 'No fue posible iniciar sesión'],
  ] as const)('explica el resultado %s', async (resultado, mensaje) => {
    const { fixture, formulario, ingresar } = preparar();
    ingresar.mockResolvedValue(resultado);
    formulario.ingresar.emit(datos);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(formulario.error()).toContain(mensaje);
    expect(formulario.enviando()).toBe(false);
  });

  it('evita el doble ingreso y deja al Shell presentar su aviso', async () => {
    const { fixture, formulario, ingresar } = preparar();
    ingresar.mockResolvedValue(ResultadoIngreso.Notificado);
    formulario.ingresar.emit(datos);
    formulario.ingresar.emit(datos);
    fixture.detectChanges();
    expect(formulario.enviando()).toBe(true);
    expect(ingresar).toHaveBeenCalledExactlyOnceWith(datos);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(formulario.error()).toBeNull();
    expect(formulario.enviando()).toBe(false);
  });
});
