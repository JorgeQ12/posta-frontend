import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LucideX } from '@lucide/angular';
import { TIPOS_AVISO } from './core/constants/avisos.constants';
import { AvisosService } from './core/services/avisos.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LucideX],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly tiposAviso = TIPOS_AVISO;
  protected readonly avisos = inject(AvisosService);
}
