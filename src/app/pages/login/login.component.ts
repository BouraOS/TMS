import { Router } from '@angular/router';
import { Component, inject } from '@angular/core';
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
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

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
  selector: 'app-login',
  standalone: true,
  imports: [
    InputIconModule,
    IconFieldModule,
    InputTextModule,
    CheckboxModule,
    ReactiveFormsModule,
    CommonModule,
    ToastModule,
  ],
  providers: [ToastService, MessageService],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  // Inject services
  authService = inject(AuthService);
  router = inject(Router);
  toastService = inject(ToastService);
  submitted = false;
  loginFormGroup = new FormGroup(
    {
      email: new FormControl<string | null>(null, [
        withMessage(Validators.email, 'Email invalide'),
        withMessage(Validators.required, 'Email est obligatoire'),
      ]),
      password: new FormControl<string | null>(null, [
        withMessage(Validators.required, 'Mot de passe est obligatoire'),
      ]),
      rememberMe: new FormControl<boolean>(false),
    },
    { updateOn: 'blur' }
  );

  get loginFormControls() {
    return this.loginFormGroup.controls;
  }

  getControl(formControlName: string) {
    return this.loginFormGroup.get(formControlName) as FormControl;
  }

  getControlError(formControlName: string) {
    const control = this.getControl(formControlName);
    return control.errors! ? control.errors['message'] : '';
  }

  isValid(formControlName: string) {
    const control = this.getControl(formControlName);
    return (control.touched || this.submitted) && control.errors;
  }

  onSubmit() {
    this.submitted = true;
    this.loginFormGroup.markAllAsTouched();
    this.loginFormGroup.markAsDirty();
  }

  login() {
    this.submitted = true;

    let email = this.loginFormGroup.get('email')?.value || '';
    let password = this.loginFormGroup.get('password')?.value || '';
    let rememberMe = this.loginFormGroup.get('rememberMe')?.value || false;
    this.router.navigate(['/dashboard/track']), (this.submitted = false);
    // this.authService.login(email, password).subscribe({
    //   next: () => this.router.navigate(['/dashboard/track']),
    //   error: (err) => {
    //     this.toastService.showError('Mot de passe ou email incorrect');
    //   },
    //   complete: () => {
    //     this.submitted = false;
    //   },
    // });
  }
}
