import {Component, DestroyRef, inject} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MatCard, MatCardActions} from '@angular/material/card';
import {MatFormField, MatInput, MatLabel} from '@angular/material/input';
import {Router, RouterLink} from '@angular/router';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {AuthQueryService} from '../../service/auth-query.service';
import {AuthService} from '../../service/auth.service';
import {CommonModule} from '@angular/common';
import {catchError, EMPTY} from 'rxjs';

@Component({
  selector: 'bdp-login',
  imports: [
    MatButton,
    MatCard,
    MatCardActions,
    MatFormField,
    MatInput,
    MatLabel,
    RouterLink,
    MatFormField,
    ReactiveFormsModule,
    CommonModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export default class LoginComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly authQueryService = inject(AuthQueryService);
  private readonly authService = inject(AuthService);

  protected errorMessage: string = '';

  constructor() {
    this.authService.logout();
  }

  protected readonly loginForm = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
  })

  protected submit(event: Event): void {
    event.preventDefault();
    this.errorMessage = ''; // Clear previous errors

    this.authQueryService.login(
      this.loginForm.controls.username.value!,
      this.loginForm.controls.password.value!
    )
      .pipe(
        catchError((error) => {
          // Extract error message from the HTTP error response
          if (error.error && error.error.message) {
            this.errorMessage = error.error.message;
          } else if (error.message) {
            this.errorMessage = error.message;
          } else {
            this.errorMessage = 'Une erreur est survenue lors de la connexion';
          }
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res) => {
        this.authService.login(res);
        this.router.navigateByUrl('/home');
      })
  }
}
