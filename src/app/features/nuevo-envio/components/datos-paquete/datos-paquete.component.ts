import {
  TEXTOS_ENVIO,
  CAMPO,
  UNIDAD,
  FORMATO_ENVIO,
  ENTRADA,
} from '../../constants/nuevo-envio.constants';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { Component, computed, input, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { LucideTriangleAlert } from '@lucide/angular';
import type { Paquete } from '../../../../shared/models/detalle-envio.model';
import type { Tarifa } from '../../../../shared/models/tarifa.model';
import type { FormularioPaquete } from '../../services/borrador-envio.service';
import type { Unidad } from '../../models/registro-envio.model';
import { medirVolumen } from '../../../../shared/utils/cotizacion.utils';

@Component({
  selector: 'app-datos-paquete',
  imports: [ReactiveFormsModule, DecimalPipe, LucideTriangleAlert],
  host: { class: 'formapaquete' },
  templateUrl: './datos-paquete.component.html',
  styleUrl: './datos-paquete.component.css',
})
export class DatosPaqueteComponent {
  readonly t = TEXTOS_ENVIO;
  readonly formato = FORMATO;
  readonly campo = CAMPO;
  readonly unidadMedida = UNIDAD;
  readonly mascara = FORMATO_ENVIO;
  readonly grupo = input.required<FormularioPaquete>();
  readonly paquete = input.required<Paquete>();
  readonly tarifa = input.required<Tarifa>();
  readonly cambiarUnidad = output<Unidad>();
  readonly volumen = computed(() => medirVolumen(this.paquete()));
  readonly excedeVolumen = computed(() => this.volumen() > this.tarifa().volumenMaximo);
  readonly excedeValor = computed(() => this.paquete().valorDeclarado > this.tarifa().valorMaximo);
  readonly medidas = [
    { nombre: CAMPO.largo, etiqueta: TEXTOS_ENVIO.paqueteDatos.largo },
    { nombre: CAMPO.ancho, etiqueta: TEXTOS_ENVIO.paqueteDatos.ancho },
    { nombre: CAMPO.alto, etiqueta: TEXTOS_ENVIO.paqueteDatos.alto },
  ] as const;
  readonly unidades = [UNIDAD.metros, UNIDAD.centimetros] as const;

  /** Normaliza la entrada decimal durante la escritura o el pegado de peso y medidas. */
  escribirMedida(campo: 'peso' | 'largo' | 'alto' | 'ancho', entrada: HTMLInputElement) {
    const origen = entrada.value.trim();
    const valor = /^-/.test(origen)
      ? ''
      : origen
          .replace('.', ',')
          .replace(/[^\d,]/g, '')
          .replace(/^,/, '0,')
          .replace(/,.*$/, (grupo) => ',' + grupo.slice(1).replaceAll(',', '').slice(0, 8));
    if (valor !== entrada.value) this.grupo().controls[campo].setValue(valor);
  }

  /** Agrupa los pesos por miles y conserva la posición del cursor al editar. */
  escribirPesos(entrada: HTMLInputElement, evento: Event) {
    const original = entrada.value;
    const caracteresRestantes = original
      .slice(entrada.selectionStart ?? original.length)
      .replace(/\D/g, '').length;
    const escrito =
      evento instanceof InputEvent &&
      (evento.inputType.startsWith(ENTRADA.eliminar) || evento.inputType === ENTRADA.insertar);
    const entero = escrito
      ? original.replaceAll('.', '')
      : original
          .trim()
          .replace(/^\$\s*/, '')
          .replace(/\s*COP$/i, '');
    const digitos = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,0{1,2})?$/.test(entero)
      ? entero.split(',')[0].replaceAll('.', '')
      : '';
    const valor = digitos ? Number(digitos).toLocaleString(FORMATO.idioma) : '';
    if (valor === original) return;
    this.grupo().controls.valorDeclarado.setValue(valor);
    let posicion = valor.length;
    for (let i = 0; i < caracteresRestantes && posicion;) {
      if (/\d/.test(valor[--posicion])) i++;
    }
    entrada.setSelectionRange(posicion, posicion);
  }
}
