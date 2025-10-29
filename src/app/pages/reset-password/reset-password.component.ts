import { Router, ActivatedRoute } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../utilities/toast.service';
import { PreloaderSpinnerService } from '../../services/preloader-spinner.service';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { CommonModule } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { SpinnerComponent } from '../../components/preloder/spinner.component';
import { MessageService } from 'primeng/api';

function withMessage(validator: ValidatorFn, message: string) {
  return (control: AbstractControl): ValidationErrors | null => {
    const errors = validator(control);
    if (errors) {
      return Object.assign(errors ?? {}, { message });
    }
    return errors;
  };
}

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  if (password !== confirmPassword) {
    return { passwordMismatch: true, message: 'Les mots de passe ne correspondent pas' };
  }
  return null;
}
@Component({
  selector: 'app-reset-password',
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
  providers: [ToastService, MessageService],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css'],
})
export class ResetPasswordComponent {
  // Inject services
  authService = inject(AuthService);
  router = inject(Router);
  toastService = inject(ToastService);
  preloaderService = inject(PreloaderSpinnerService);

  submitted = signal<boolean>(false);
  token = this.route.snapshot.queryParams['token'];
  value!: string;
  resetPasswordFormGroup = new FormGroup(
    {
      password: new FormControl<string | null>(null, [
        withMessage(Validators.required, 'Mot de passe est obligatoire'),
      ]),
      confirmPassword: new FormControl<string | null>(null, [
        withMessage(Validators.required, 'Confirmer le mot de passe est obligatoire'),
      ]),
    },
    { validators: passwordMatchValidator, updateOn: 'blur' }
  );

  constructor(private route: ActivatedRoute) {}

  get resetPasswordFormControls() {
    return this.resetPasswordFormGroup.controls;
  }

  getControl(formControlName: string) {
    return this.resetPasswordFormGroup.get(formControlName) as FormControl;
  }

  getControlError(formControlName: string) {
    const control = this.getControl(formControlName);
    return control.errors ? control.errors['message'] : '';
  }

  isValid(formControlName: string) {
    const control = this.getControl(formControlName);
    return control.touched && control.errors;
  }

  onInputFocus(formControlName: string) {
    const control = this.getControl(formControlName);
    control.markAsTouched();
  }

  onSubmit() {
    this.submitted.set(true);
    this.resetPasswordFormGroup.markAllAsTouched();
    if (this.resetPasswordFormGroup.valid) {
      this.resetPassword();
    }
  }

  resetPassword() {
    this.preloaderService.show();

    this.authService.resetPassword(this.token, this.resetPasswordFormGroup.value.password ?? '').subscribe({
      next: () => {
        this.submitted.set(true);
        this.preloaderService.hide();
        this.toastService.showSuccess('Votre mot de passe a été réinitialisé avec succès');
        this.router.navigate(['/login']);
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
