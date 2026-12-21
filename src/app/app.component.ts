import { NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LucideTriangleAlert } from '@lucide/angular';

import { CargaService } from './core/services/carga.service';
import { ErrorModal } from './shared/components/modal/enums/error-modal.enum';
import { ModalComponent } from './shared/components/modal/modal.component';
import { ModalService } from './shared/components/modal/services/modal.service';
import { ICONOS } from './shared/config/iconos.config';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NgTemplateOutlet, ModalComponent, LucideTriangleAlert],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly iconos = ICONOS;
  protected readonly modales = inject(ModalService);
  protected readonly carga = inject(CargaService);
  protected readonly errores = ErrorModal;
}
