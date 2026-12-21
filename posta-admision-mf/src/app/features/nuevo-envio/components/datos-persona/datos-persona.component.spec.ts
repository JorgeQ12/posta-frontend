import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AdmisionService } from '../../services/admision.service';
import { BorradorEnvioService } from '../../services/borrador-envio.service';
import { borrador, ciudades, envio } from '../../testing/admision.fixture';
import { DatosPersonaComponent } from './datos-persona.component';

describe('DatosPersonaComponent', () => {
  function preparar() {
    const consultarCliente = vi
      .fn<AdmisionService['consultarCliente']>()
      .mockReturnValue(of(envio.remitente));
    TestBed.configureTestingModule({
      providers: [
        BorradorEnvioService,
        { provide: AdmisionService, useValue: { consultarCliente } },
      ],
    });
    const grupo = TestBed.inject(BorradorEnvioService).formulario.controls.remitente;
    const vista = TestBed.createComponent(DatosPersonaComponent);
    vista.componentRef.setInput('rol', 'remitente');
    vista.componentRef.setInput('grupo', grupo);
    vista.componentRef.setInput('ciudades', ciudades);
    return { vista, grupo, consultarCliente };
  }

  it('filtra el documento según el tipo y rechaza pegados que corrompen el valor', () => {
    const { vista, grupo } = preparar();
    vista.detectChanges();
    const campo: HTMLInputElement = vista.nativeElement.querySelector('#remitente-documento');
    campo.value = '01-2X';
    campo.dispatchEvent(new Event('input'));
    expect(grupo.controls.documento.value).toBe('012');
    const pegar = (texto: string) => {
      const evento = new Event('paste', { cancelable: true });
      Object.defineProperty(evento, 'clipboardData', { value: { getData: () => texto } });
      campo.dispatchEvent(evento);
      return evento.defaultPrevented;
    };
    expect(pegar('1a')).toBe(true);
    expect(grupo.controls.documento.hasError('pegadoInvalido')).toBe(true);
    expect(campo.value).toBe('012');
    grupo.controls.tipoDocumento.setValue('Pasaporte');
    vista.detectChanges();
    expect(pegar('1a')).toBe(false);
    campo.value = 'ab-12';
    campo.dispatchEvent(new Event('input'));
    expect(grupo.controls.documento.value).toBe('AB12');
  });

  it('permite reintentar la consulta y capturar los datos de un cliente nuevo', () => {
    const { vista, grupo, consultarCliente } = preparar();
    consultarCliente
      .mockReturnValueOnce(throwError(() => new Error('Servicio no disponible')))
      .mockReturnValueOnce(of(null));
    vista.detectChanges();
    grupo.controls.documento.setValue('12');
    vista.detectChanges();
    const raiz: HTMLElement = vista.nativeElement;
    expect(raiz.textContent).toContain('Sigue escribiendo');
    const campo = (nombre: string) => raiz.querySelector<HTMLInputElement>('#remitente-' + nombre)!;
    campo('documento').dispatchEvent(new Event('blur'));
    vista.detectChanges();
    expect(raiz.querySelector('.fallo')).not.toBeNull();
    raiz.querySelector<HTMLButtonElement>('.alternativas button')!.click();
    vista.detectChanges();
    expect(consultarCliente).toHaveBeenCalledTimes(2);
    expect(raiz.textContent).toContain('Cliente nuevo');
    for (const [nombre, captura, esperado] of [
      ['primerNombre', 'Lú1 is', 'Lúis'],
      ['telefono', '300-12+3', '300123'],
      ['direccion', 'Calle 1 #2-3@!', 'Calle 1 #2-3'],
    ] as const) {
      const entrada = campo(nombre);
      expect(entrada.readOnly).toBe(false);
      entrada.value = captura;
      entrada.dispatchEvent(new Event('input'));
      expect(grupo.controls[nombre].value).toBe(esperado);
    }
  });

  it('descarta respuestas antiguas y conserva campos corregidos al completar el contacto', () => {
    const { vista, grupo, consultarCliente } = preparar();
    const anterior = new Subject<typeof envio.remitente>();
    const actual = new Subject<typeof envio.remitente>();
    consultarCliente.mockReturnValueOnce(anterior).mockReturnValueOnce(actual);
    vista.detectChanges();
    const buscar = (numero: string) => {
      grupo.controls.documento.setValue(numero);
      vista.nativeElement.querySelector('#remitente-documento').dispatchEvent(new Event('blur'));
    };
    buscar('555');
    buscar('000123');
    expect(anterior.observed).toBe(false);
    anterior.next(envio.destinatario);
    expect(grupo.controls.primerNombre.value).toBe('');
    grupo.controls.direccion.setValue('Carrera 8');
    actual.next(envio.remitente);
    vista.detectChanges();
    expect(grupo.controls.direccion.value).toBe('Carrera 8');
    expect(grupo.controls.primerNombre.value).toBe('Luis');
    vista.componentRef.setInput(
      'ciudades',
      ciudades.filter((c) => c.idCiudad !== '01'),
    );
    vista.detectChanges();
    expect(vista.nativeElement.textContent).toContain('ya no está disponible');
    vista.nativeElement.querySelector('.estado-cliente button').click();
    vista.detectChanges();
    expect(vista.nativeElement.querySelector('#remitente-primerNombre').readOnly).toBe(false);
    expect(vista.nativeElement.textContent).toContain('Edita los datos');
    vista.destroy();
    expect(actual.observed).toBe(false);
  });

  it('completa el contacto al salir del documento y lo limpia al cambiar de cliente', () => {
    const { vista, grupo, consultarCliente } = preparar();
    vista.detectChanges();
    grupo.controls.documento.setValue('000123');
    vista.nativeElement.querySelector('#remitente-documento').dispatchEvent(new Event('blur'));
    expect(consultarCliente).toHaveBeenCalledExactlyOnceWith('CC', '000123');
    expect(grupo.getRawValue()).toEqual(borrador.datos.remitente);
    grupo.controls.documento.setValue('00');
    expect(grupo.controls.primerNombre.value).toBe('');
    expect(consultarCliente).toHaveBeenCalledTimes(1);
  });

  it('conserva las correcciones de un grupo recuperado al volver de la revisión', () => {
    const { vista, grupo, consultarCliente } = preparar();
    grupo.setValue({ ...borrador.datos.remitente, direccion: 'Carrera 23' });
    vista.detectChanges();
    vista.nativeElement.querySelector('#remitente-documento').dispatchEvent(new Event('blur'));
    expect(consultarCliente).not.toHaveBeenCalled();
    expect(grupo.controls.direccion.value).toBe('Carrera 23');
  });
});
