import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { ErrorCampo } from '../../enums/error-campo.enum';
import { ErrorCampoComponent } from './error-campo.component';

it('ErrorCampoComponent prioriza el mensaje del formulario sobre el predeterminado', () => {
  const vista = TestBed.createComponent(ErrorCampoComponent);
  vista.componentRef.setInput('aviso', { tipo: ErrorCampo.DecimalIncompleto });
  vista.detectChanges();
  expect(vista.nativeElement.textContent.trim()).toBe('Completa la cifra después de la coma.');
  vista.componentRef.setInput('aviso', { tipo: ErrorCampo.Limite, texto: 'Máximo 100 kg.' });
  vista.detectChanges();
  expect(vista.nativeElement.textContent.trim()).toBe('Máximo 100 kg.');
});
