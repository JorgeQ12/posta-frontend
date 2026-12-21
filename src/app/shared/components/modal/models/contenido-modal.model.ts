import type { TemplateRef } from '@angular/core';
import type { ErrorModal } from '../enums/error-modal.enum';

export type ContenidoModal = TemplateRef<unknown> | ErrorModal;
