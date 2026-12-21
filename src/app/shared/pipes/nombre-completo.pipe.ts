import { Pipe, type PipeTransform } from '@angular/core';
import type { Persona } from '../models/detalle-envio.model';

@Pipe({ name: 'nombreCompleto' })
export class NombreCompletoPipe implements PipeTransform {
  /** Presenta los nombres y apellidos registrados en el envío, omitiendo los opcionales vacíos. */
  transform(persona: Persona): string {
    const { primerNombre, segundoNombre, primerApellido, segundoApellido } = persona;
    return [primerNombre, segundoNombre, primerApellido, segundoApellido].filter(Boolean).join(' ');
  }
}
