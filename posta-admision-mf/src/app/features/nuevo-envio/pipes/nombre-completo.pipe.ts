import { Pipe, type PipeTransform } from '@angular/core';
import type { Persona } from '../models/admision-api.model';

/** Une solo las partes del nombre suministradas por el cliente. */
@Pipe({ name: 'nombreCompleto' })
export class NombreCompletoPipe implements PipeTransform {
  /** Mantiene el orden usado en la revisión y los documentos. */
  transform({ primerNombre, segundoNombre, primerApellido, segundoApellido }: Persona): string {
    return [primerNombre, segundoNombre, primerApellido, segundoApellido].filter(Boolean).join(' ');
  }
}
