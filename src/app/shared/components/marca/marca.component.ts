import { FORMATO } from '../../constants/formato.constants';
import { Component } from '@angular/core';

@Component({
  selector: 'app-marca',
  templateUrl: './marca.component.html',
  styleUrl: './marca.component.css',
})
export class MarcaComponent {
  protected readonly nombre = FORMATO.marca;
}
