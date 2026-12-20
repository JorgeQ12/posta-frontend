import {
  TEXTOS_ENVIO,
  CAMPO,
  ROL,
  UNIDAD,
  FORMATO_ENVIO,
} from '../../constants/nuevo-envio.constants';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { LucidePencil } from '@lucide/angular';
import type { Ciudad, RegistroEnvio, Unidad } from '../../models/registro-envio.model';
import { medirVolumen } from '../../../../shared/utils/cotizacion.utils';

@Component({
  selector: 'app-revision-envio',
  imports: [DecimalPipe, LucidePencil],
  host: { class: 'revision' },
  templateUrl: './revision-envio.component.html',
  styleUrl: './revision-envio.component.css',
})
export class RevisionEnvioComponent {
  readonly t = TEXTOS_ENVIO;
  readonly formato = FORMATO;
  readonly campo = CAMPO;
  readonly unidadMedida = UNIDAD;
  readonly mascara = FORMATO_ENVIO;
  readonly datos = input.required<Omit<RegistroEnvio, 'totalAceptado'>>();
  readonly unidad = input.required<Unidad>();
  readonly ciudades = input.required<Ciudad[]>();
  readonly editar = output<'paquete' | 'remitente' | 'destinatario'>();
  readonly roles = [ROL.remitente, ROL.destinatario] as const;
  readonly volumen = medirVolumen;

  /** Resuelve el nombre de la ciudad elegida para mostrarlo durante la revisión. */
  ciudad(idCiudad: string) {
    return this.ciudades().find((c) => c.idCiudad === idCiudad)?.nombre;
  }
}
