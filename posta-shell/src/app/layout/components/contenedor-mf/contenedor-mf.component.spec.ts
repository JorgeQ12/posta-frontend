import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LOGIN } from '../../../core/microfrontends/catalogo/config/catalogo-mf.config';
import { EstadoMf } from '../../../core/microfrontends/ciclo-de-vida/enums/estado-mf.enum';
import { ContenedorMfComponent } from './contenedor-mf.component';
import { prepararContenedor } from './testing/contenedor-mf.fixture';

describe('ContenedorMfComponent', () => {
  it('conserva el nodo de montaje al reintentar y solo lo muestra con la visita activa', async () => {
    const orquestador = prepararContenedor();
    const fixture = TestBed.createComponent(ContenedorMfComponent);
    fixture.componentRef.setInput('mf', LOGIN);
    fixture.detectChanges();
    await fixture.whenStable();
    const raiz: HTMLElement = fixture.nativeElement;
    const nodo = raiz.querySelector('div')!;
    expect(nodo.hidden).toBe(true);
    expect(orquestador.abrir).toHaveBeenCalledExactlyOnceWith(nodo, LOGIN, '/');
    orquestador.estado.set(EstadoMf.Error);
    fixture.detectChanges();
    expect(raiz.querySelector('h2')?.textContent).toContain(LOGIN.titulo);
    raiz.querySelector('button')!.click();
    expect(orquestador.abrir).toHaveBeenCalledTimes(2);
    expect(orquestador.abrir).toHaveBeenLastCalledWith(nodo, LOGIN, '/');
    orquestador.estado.set(EstadoMf.Activo);
    fixture.detectChanges();
    expect(nodo.hidden).toBe(false);
    expect(raiz.querySelector('posta-estado-vacio')).toBeNull();
  });
});
