import {
  REMITENTE,
  ROLES_PERSONA,
  UNIDAD,
  FORMATO_ENVIO,
  type Unidad,
} from '../../constants/nuevo-envio.constants';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { LucideArrowRight, LucidePencil } from '@lucide/angular';
import { NombreCompletoPipe } from '../../../../shared/pipes/nombre-completo.pipe';
import { ICONOS } from '../../../../shared/config/iconos.config';
import type { Ciudad, RegistroEnvio, RolPersona } from '../../models/registro-envio.model';
import { medirVolumen } from '../../utils/cotizacion.utils';

@Component({
  selector: 'app-revision-envio',
  imports: [DecimalPipe, NombreCompletoPipe, LucideArrowRight, LucidePencil],
  templateUrl: './revision-envio.component.html',
  styleUrl: './revision-envio.component.css',
})
export class RevisionEnvioComponent {
  protected readonly iconos = ICONOS;
  readonly formato = FORMATO;
  readonly unidadMedida = UNIDAD;
  readonly mascara = FORMATO_ENVIO;
  readonly datos = input.required<Omit<RegistroEnvio, 'totalAceptado'>>();
  readonly unidad = input.required<Unidad>();
  readonly ciudades = input.required<Ciudad[]>();
  readonly editarPersona = output<RolPersona>();
  readonly editarPaquete = output<void>();
  readonly roles = ROLES_PERSONA;
  readonly remitente = REMITENTE;
  readonly volumen = medirVolumen;

  /** Resuelve el nombre de la ciudad elegida para mostrarlo durante la revisión. */
  ciudad(idCiudad: string) {
    return this.ciudades().find((c) => c.idCiudad === idCiudad)?.nombre;
  }
}
