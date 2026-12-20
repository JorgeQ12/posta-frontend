import { TEXTOS_ENVIO, CAMPO, ROL } from '../../constants/nuevo-envio.constants';
import { TIPOS_DOCUMENTO } from '../../../../shared/constants/documentos.constants';
import { Component, computed, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { LucideChevronDown } from '@lucide/angular';
import type { Ciudad, RolPersona } from '../../models/registro-envio.model';
import type { FormularioPersona } from '../../services/borrador-envio.service';
import { documentoNumerico } from '../../validators/persona.validator';

@Component({
  selector: 'app-datos-persona',
  imports: [ReactiveFormsModule, LucideChevronDown],
  host: { class: 'contacto', '[class.destinatario]': '!esOrigen()', '[id]': 'rol()' },
  templateUrl: './datos-persona.component.html',
  styleUrl: './datos-persona.component.css',
})
export class DatosPersonaComponent {
  readonly t = TEXTOS_ENVIO;
  readonly campo = CAMPO;
  readonly grupo = input.required<FormularioPersona>();
  readonly rol = input.required<RolPersona>();
  readonly ciudades = input.required<Ciudad[]>();
  readonly esOrigen = computed(() => this.rol() === ROL.remitente);
  readonly documentoNumerico = documentoNumerico;
  readonly tipos = Object.values(TIPOS_DOCUMENTO);
  readonly campos = [
    { nombre: CAMPO.tipoDocumento, etiqueta: TEXTOS_ENVIO.persona.tipoDocumento },
    { nombre: CAMPO.documento, etiqueta: TEXTOS_ENVIO.persona.documento },
    { nombre: CAMPO.primerNombre, etiqueta: TEXTOS_ENVIO.persona.primerNombre },
    { nombre: CAMPO.segundoNombre, etiqueta: TEXTOS_ENVIO.persona.segundoNombre },
    { nombre: CAMPO.primerApellido, etiqueta: TEXTOS_ENVIO.persona.primerApellido },
    { nombre: CAMPO.segundoApellido, etiqueta: TEXTOS_ENVIO.persona.segundoApellido },
    { nombre: CAMPO.telefono, etiqueta: TEXTOS_ENVIO.persona.telefono },
    { nombre: CAMPO.idCiudad, etiqueta: TEXTOS_ENVIO.persona.ciudadOrigen },
    { nombre: CAMPO.direccion, etiqueta: TEXTOS_ENVIO.persona.direccion },
  ] as const;

  /** Elimina los caracteres no permitidos según el campo y el tipo de documento. */
  filtrar(
    nombre: Exclude<keyof FormularioPersona['controls'], 'tipoDocumento' | 'idCiudad'>,
    entrada: HTMLInputElement,
  ) {
    const tipo = this.grupo().controls.tipoDocumento.value;
    const valor = entrada.value.normalize();
    let limpio: string;
    switch (nombre) {
      case CAMPO.documento:
        limpio = valor.replace(documentoNumerico(tipo) ? /\D/g : /[^a-zA-Z0-9]/g, '');
        break;
      case CAMPO.telefono:
        limpio = valor.replace(/\D/g, '');
        break;
      case CAMPO.direccion:
        limpio = valor.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 #.,/°º-]/g, '');
        break;
      default:
        limpio = valor.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '');
    }
    if (limpio !== entrada.value) this.grupo().controls[nombre].setValue(limpio);
  }
}
