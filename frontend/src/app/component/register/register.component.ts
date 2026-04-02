import {Component, DestroyRef, inject} from '@angular/core';
import {MatFormField, MatInput, MatLabel} from '@angular/material/input';
import {MatCard, MatCardActions} from '@angular/material/card';
import {MatButton} from '@angular/material/button';
import {Router, RouterLink} from '@angular/router';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import {AuthQueryService} from '../../service/auth-query.service';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {AuthService} from '../../service/auth.service';
import {CommonModule} from '@angular/common';
import {catchError, EMPTY} from 'rxjs';
import { MatError } from '@angular/material/form-field';
import {MatSnackBar} from '@angular/material/snack-bar';

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value
  const errors = password === confirmPassword ? null : {passwordMismatch: true}
  group.get('confirmPassword')?.setErrors(errors)
  return errors;
}

@Component({
  selector: 'bdp-register',
  imports: [
    MatFormField,
    MatInput,
    MatLabel,
    MatCard,
    MatCardActions,
    MatButton,
    RouterLink,
    ReactiveFormsModule,
    CommonModule,
    MatError,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export default class RegisterComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly authQueryService = inject(AuthQueryService);
  private readonly _snackBar = inject(MatSnackBar);

  protected errorMessage: string = '';

  protected readonly registerForm = new FormGroup(
    {
      username: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern('^[a-zA-Z0-9_]+$'),
      ]),
      password: new FormControl('', [
        Validators.required,
        Validators.minLength(6),
      ]),
      confirmPassword: new FormControl('', [Validators.required]),
    },
    {validators: passwordMatchValidator}
  );
  protected submit(event: Event): void {
    event.preventDefault();
    this.errorMessage = ''; // Clear previous errors

    this.authQueryService.register(
      this.registerForm.controls.username.value!,
      this.registerForm.controls.password.value!
    )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => {
          if (error.error && error.error.message) {
            this.errorMessage = error.error.message;
          } else if (error.message) {
            this.errorMessage = error.message;
          } else {
            this.errorMessage = 'Une erreur est survenue lors de l\'inscription';
          }
          return EMPTY;
        })
      )
      .subscribe(() => {
        this._snackBar.open('Compte créé avec succès !', undefined, {horizontalPosition:'center', verticalPosition:'top', duration: 2000})
        this.router.navigateByUrl('/login');
      })
  }

  protected getPasswordError(): string | null {
    const passwordCtrl = this.registerForm.controls.password;
    if (passwordCtrl.hasError('required')) {
      return 'Le mot de passe est requis';
    }
    if (passwordCtrl.hasError('minlength')) {
      return 'Le mot de passe doit contenir au moins 6 caractères';
    }
    return null;
  }
}
