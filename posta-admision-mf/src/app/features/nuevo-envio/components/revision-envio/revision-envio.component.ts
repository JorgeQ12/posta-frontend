import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideArrowRight, LucidePencil } from '@lucide/angular';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { ROLES_PERSONA, UNIDAD } from '../../constants/nuevo-envio.constants';
import type { Ciudad, RegistroEnvio } from '../../models/admision-api.model';
import type { RolPersona, Unidad } from '../../models/nuevo-envio.model';
import { NombreCompletoPipe } from '../../pipes/nombre-completo.pipe';
import { medirVolumen } from '../../utils/cotizacion.utils';

/** Reúne los datos a registrar y permite volver a editar un grupo concreto. */
@Component({
  selector: 'app-revision-envio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, LucideArrowRight, LucidePencil, NombreCompletoPipe],
  templateUrl: './revision-envio.component.html',
  styleUrl: './revision-envio.component.css',
})
export class RevisionEnvioComponent {
  readonly datos = input.required<Omit<RegistroEnvio, 'totalAceptado'>>();
  readonly ciudades = input.required<readonly Ciudad[]>();
  readonly unidad = input.required<Unidad>();
  readonly editarPersona = output<RolPersona>();
  readonly editarPaquete = output<void>();
  protected readonly iconos = ICONOS;
  protected readonly formato = FORMATO;
  protected readonly unidadMedida = UNIDAD;
  protected readonly roles = ROLES_PERSONA;
  protected readonly remitente = ROLES_PERSONA[0];
  protected readonly volumen = medirVolumen;

  protected ciudad(id: string): string | undefined {
    return this.ciudades().find(({ idCiudad }) => idCiudad === id)?.nombre;
  }
}
