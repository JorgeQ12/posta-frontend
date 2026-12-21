import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DocumentosService } from '../../core/documentos/services/documentos.service';
import { ModalService } from '../../core/modales/services/modal.service';
import { VistaDocumentoComponent } from '../../shared/components/documentos/components/vista-documento/vista-documento.component';
import { BarraNavegacionComponent } from '../components/barra-navegacion/barra-navegacion.component';

/** Conserva la navegación y el área de trabajo durante los cambios de MF. */
@Component({
  selector: 'posta-shell-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, BarraNavegacionComponent, VistaDocumentoComponent],
  templateUrl: './shell-layout.component.html',
  styleUrl: './shell-layout.component.css',
})
export class ShellLayoutComponent {
  protected readonly documentos = inject(DocumentosService);
  protected readonly modales = inject(ModalService);
}
