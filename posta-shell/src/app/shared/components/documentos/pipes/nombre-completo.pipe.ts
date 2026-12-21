import { Pipe, type PipeTransform } from '@angular/core';
import type { PersonaDocumento } from 'posta-mf-contrato';

/** Muestra los nombres y apellidos registrados en la fecha de la venta. */
@Pipe({ name: 'nombreCompleto' })
export class NombreCompletoPipe implements PipeTransform {
  /** Omite los campos opcionales vacíos en los dos documentos. */
  transform(persona: PersonaDocumento): string {
    return [
      persona.primerNombre,
      persona.segundoNombre,
      persona.primerApellido,
      persona.segundoApellido,
    ]
      .filter(Boolean)
      .join(' ');
  }
}
