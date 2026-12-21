import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ModalService } from '../shared/components/modal/services/modal.service';
import { BarraNavegacionComponent } from './components/barra-navegacion/barra-navegacion.component';

@Component({
  selector: 'app-layout',
  imports: [BarraNavegacionComponent, RouterOutlet],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent {
  protected readonly modales = inject(ModalService);
}
