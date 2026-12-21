import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { LucideCheck, LucideCircleCheck, LucideInfo, LucidePencil } from '@lucide/angular';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { EstadoVacioComponent } from '../../components/estado-vacio/estado-vacio.component';
import { FormularioTarifaComponent } from '../../components/formulario-tarifa/formulario-tarifa.component';
import { ErrorTarifa } from '../../enums/tarifa.enum';
import type { Tarifa } from '../../models/tarifa.model';
import { TarifasService } from '../../services/tarifas.service';

/** Compone la consulta y el editor. Conserva el foco visual en el título al cambiar de modo. */
@Component({
  selector: 'app-tarifas-page',
  imports: [
    EstadoVacioComponent,
    FormularioTarifaComponent,
    LucideCheck,
    LucideCircleCheck,
    LucideInfo,
    LucidePencil,
  ],
  providers: [TarifasService],
  templateUrl: './tarifas-page.component.html',
  styleUrl: './tarifas-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarifasPageComponent {
  private readonly titulo = viewChild.required<ElementRef<HTMLElement>>('titulo');

  protected readonly iconos = ICONOS;
  protected readonly errorTarifa = ErrorTarifa;
  protected readonly tarifas = inject(TarifasService);

  constructor() {
    this.tarifas.recargar();
  }

  protected editar(): void {
    this.tarifas.editar();
    this.mostrarInicio();
  }

  protected cancelar(): void {
    if (!this.tarifas.guardando()) {
      this.mostrarInicio();
      this.tarifas.cancelar();
    }
  }

  protected guardar(propuesta: Tarifa): void {
    this.tarifas.guardar(propuesta, () => this.mostrarInicio());
  }

  private mostrarInicio(): void {
    this.titulo().nativeElement.scrollIntoView({ block: 'nearest' });
  }
}
