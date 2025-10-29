import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root', 
})
export class ToastService {

  constructor(private messageService: MessageService) {}

  showSuccess(detail: string, summary: string = 'Succès', key: string= 'bl') {
    this.messageService.add({
      severity: 'success',
      summary: summary,
      detail: detail,
      key: key,
      life: 3000,
    });
  }

  showError(detail: string, summary: string = 'Erreur', key: string= 'bl') {
    this.messageService.add({
      severity: 'error',
      summary: summary,
      detail: detail,
      key: key,
      life: 3000,
    });
  }
  showWarning(detail: string, summary: string = 'Avertissement', key: string= 'bl') {
    this.messageService.add({
      severity: 'warn',
      summary: summary,
      detail: detail,
      key: key,
      life: 3000,
    });
  }

}
