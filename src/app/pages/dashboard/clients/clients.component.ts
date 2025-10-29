import { Component, inject, OnInit, signal} from '@angular/core';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { CommonModule } from '@angular/common';
import { TruncatePipe } from '../../../pipes/truncate.pipe';
import {
  type ModalActionType,
  ModalActions,
  StatusOptionType,
  statusOptions,
} from '../../../constants/constants';
import { UtilitiesModule } from '../../../utilities/utilities.module';
import { HelpersService } from '../../../utilities/helpers.service';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Client, ClientsService } from '../../../services/clients.service';
import { ButtonModule } from 'primeng/button';
import { ToastService } from '../../../utilities/toast.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { PreloaderSpinnerService } from '../../../services/preloader-spinner.service';
@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [
    TableModule,
    CommonModule,
    TruncatePipe,
    InputTextModule,
    DialogModule,
    DividerModule,
    InputTextareaModule,
    TagModule,
    TooltipModule,
    UtilitiesModule,
    FormsModule,
    SelectButtonModule,
    ReactiveFormsModule,
    ButtonModule,
    ToastModule,
],
  providers: [ ToastService, MessageService ],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.css',
})
export class ClientsComponent implements OnInit {
  // Services:
  helpersService = inject(HelpersService);
  clientsServive = inject(ClientsService);
  toastService = inject(ToastService);
  preloaderService = inject(PreloaderSpinnerService);

  // Table States:
  loading = false;
  totalRecords: number = 0; // total number of items
  page: number = 0; // current page
  size: number = 10; // number of items per page
  clients = signal<any[]>([]);

  // Signals:
  currentModalAction = signal<ModalActionType>(ModalActions.Close);
  selectedClient = signal<any>(null);
  statusOptions: StatusOptionType[] = statusOptions;
  searchQuery: string = '';
  selectedStatus: string = '';

  // user Form Validation
  clientForm: FormGroup;
  constructor(private fb: FormBuilder) {
    this.clientForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      responsable: ['', [Validators.required, Validators.minLength(2)]],
      numMarche: ['', [Validators.required, Validators.minLength(2)]],
      numContrat: ['', [Validators.required, Validators.minLength(2)]],
      titre: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      address: ['', Validators.minLength(8)],
      status: ['ENABLED', Validators.required]
    })
  }
  resetForm() {
    this.clientForm.reset(
      {
        name: '',
        responsable: '',
        numMarche: '',
        numContrat: '',
        titre: '',
        email: '',
        phone: '',
        address: '',
        status: 'ENABLED'
      }
    );
    this.clientForm.markAsPristine();
    this.clientForm.markAsUntouched();
    this.clientForm.updateValueAndValidity();
  }
  ngOnInit(): void {
    this.getAllClients();
  }

  getAllClients() {
    this.loading = true;
    this.preloaderService.show();
    this.clientsServive.getClients(this.page, this.size, this.searchQuery , this.selectedStatus).subscribe(
      {
        next: data => {
          this.clients.set(data.content);
          this.totalRecords = data.totalElements;
          this.preloaderService.hide();
        },
        error: err => {
          console.error('Error fetching projects:', err);
          this.preloaderService.hide();
        },
        complete: () => {
          this.loading = false;
          this.preloaderService.hide();
        }
      }
    )
  }
  onPageChange(event: any) {
    this.page = event.first / event.rows;
    this.size = event.rows;
    this.getAllClients();
  }

  // Close Any Modal & CleanUp
  closeModal() {
    this.currentModalAction.set(ModalActions.Close);
    // CleanUp
    this.selectedClient.set(null);
    this.clientForm.get('status')?.enable()
    this.resetForm();
  }

  // Add Client
  openAddClientModal() {
    this.currentModalAction.set(ModalActions.Add);
  }

  addClient() {
    this.preloaderService.show();
    this.clientsServive.saveClient(this.clientForm.value).subscribe({
      next: (res) => {
        this.toastService.showSuccess("Client ajouté avec succès");
      },
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError(err.error.message);
      },
      complete: () => {
        this.getAllClients();
        this.closeModal();
        this.preloaderService.hide();
      }
    });
  }

  // Edit Client
  openEditClientModal(client: any) {
    this.currentModalAction.set(ModalActions.Edit);
    this.selectedClient.set(client);
    this.clientForm.patchValue(client);
  }

  editClient() {
    this.preloaderService.show();
    this.clientsServive.updateClient(this.selectedClient().clientId, this.clientForm.value).subscribe({
      next: (res) => {
        this.clients.update(clients => clients.map((client: any) => {
          if (client.clientId === this.selectedClient().clientId)  return res;
          return client;
          })
        )
        this.toastService.showSuccess("Client modifié avec succès")
      },
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError("Échec de la modification du client");
      },
      complete: () => {
        this.closeModal();
        this.preloaderService.hide();
      }
    })
  }

  // View Client
  openViewClientModal(client: any) {
    this.currentModalAction.set(ModalActions.View);
    this.selectedClient.set(client);
    this.clientForm.patchValue(client);
    this.clientForm.get('status')?.disable()
  }

  // delete Client
  openDeleteClientModal(client: Client) {
    this.currentModalAction.set(ModalActions.Delete);
    this.selectedClient.set(client);
  }

  deleteClient() {
    this.preloaderService.show();
    this.clientsServive.deleteClient(this.selectedClient()).subscribe({
      next: (res) => {
        this.clients.update(clients => clients.filter((client: Client) => client.clientId !== this.selectedClient().clientId));
        this.toastService.showSuccess("Client supprimé avec succès");
      },
      error: (err) => {
        this.closeModal();
        this.preloaderService.hide();
        this.toastService.showError("Échec de la suppression du client");
      },
      complete: () => {
        this.closeModal();
        this.preloaderService.hide();
      }
    })
  }

  // handle Search
  onSearch() {
    this.page = 0;
    this.getAllClients();
  }

  // handle filter by status
  onStatusChange(event : any) {
    this.selectedStatus = event.value;
    this.page = 0;
    this.getAllClients();
  }

  exportClients() {
    this.preloaderService.show();
    this.clientsServive.exportClients(this.searchQuery , this.selectedStatus).subscribe({
      next: (res) => {
        const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'clients.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError("Échec de l'exportation des clients");
      },
      complete: () => this.preloaderService.hide()
    });
  }
}
