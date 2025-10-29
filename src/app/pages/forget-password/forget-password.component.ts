import { Router } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../utilities/toast.service';
import { PreloaderSpinnerService } from '../../services/preloader-spinner.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { SpinnerComponent } from '../../components/preloder/spinner.component';

function withMessage(validator: ValidatorFn, message: string) {
  return (control: AbstractControl): ValidationErrors | null => {
    const errors = validator(control);
    if (errors) {
      return Object.assign(errors ?? {}, { message });
    }
    return errors;
  };
}
@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [
    InputIconModule,
    IconFieldModule,
    InputTextModule,
    CheckboxModule,
    ReactiveFormsModule,
    CommonModule,
    ToastModule,
    SpinnerComponent,
  ],
  providers: [ ToastService, MessageService ],
  templateUrl: './forget-password.component.html',
  styleUrl: './forget-password.component.css',
})
export class ForgetPasswordComponent {

  // Inject services
  authService = inject(AuthService);
  router = inject(Router);
  toastService = inject(ToastService);
  preloaderService = inject(PreloaderSpinnerService);

  submitted = signal<boolean>(false);
  formGroup = new FormGroup(
    {
      email: new FormControl<string | null>(null, [
        withMessage(Validators.email, 'Email invalide'),
        withMessage(Validators.required, 'Email est obligatoire'),
      ]),
    },
    { updateOn: 'blur' }
  );

  get formControls() {
    return this.formGroup.controls;
  }

  getControl(formControlName: string) {
    return this.formGroup.get(formControlName) as FormControl;
  }

  getControlError(formControlName: string) {
    const control = this.getControl(formControlName);
    return control.errors! ? control.errors['message'] : '';
  }

  isValid(formControlName: string) {
    const control = this.getControl(formControlName);
    return (control.touched) && control.errors;
  }

  onSubmit() {
    this.submitted.set(true);
    this.formGroup.markAllAsTouched();
    this.formGroup.markAsDirty();
  }

  forgetPassword() {
    let email = this.formGroup.get('email')?.value || '';
    this.preloaderService.show();

    this.authService.forgetPassword(email).subscribe({
      next: () => {
        this.submitted.set(true);
        this.preloaderService.hide();
        this.toastService.showSuccess('Un email de réinitialisation a été envoyé à votre email');
      },
      error: (err) => {
        this.preloaderService.hide();
        this.toastService.showError(err.error.message);
      },
      complete: () => {
        this.preloaderService.hide();
        this.submitted.set(true);
      }
    });
  }
}
