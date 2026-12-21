import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BarraLateralComponent } from './components/barra-lateral/barra-lateral.component';

@Component({
  selector: 'app-layout',
  imports: [BarraLateralComponent, RouterOutlet],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent {}
