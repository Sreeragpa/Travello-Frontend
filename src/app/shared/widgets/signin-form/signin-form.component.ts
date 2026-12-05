import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { GoogleSigninButtonModule, SocialAuthService } from '@abacritt/angularx-social-login';
import { catchError, EMPTY, exhaustMap, filter } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Ilogin } from '../../../core/models/auth.models';

@Component({
  selector: 'app-signin-form',
  imports: [RouterLink, ReactiveFormsModule, GoogleSigninButtonModule],
  templateUrl: './signin-form.component.html',
  styleUrls: ['../auth-form.css', './signin-form.component.css']
})
export class SigninFormComponent {
  @Output() formdata = new EventEmitter<Ilogin>();
  @Input() error = '';
  @Input() isLoading = false;

  readonly signinForm;
  showPassword = false;
  readonly googleError = signal('');

  constructor(
    fb: FormBuilder,
    authService: AuthService,
    googleAuthService: SocialAuthService,
    router: Router
  ) {
    this.signinForm = fb.nonNullable.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    googleAuthService.authState.pipe(
      filter(user => Boolean(user?.idToken)),
      exhaustMap(user => {
        this.googleError.set('');
        return authService.loginWithGoogle(user.idToken).pipe(
          catchError(() => {
            this.googleError.set('Could not sign in with Google. Please try again.');
            return EMPTY;
          })
        );
      }),
      takeUntilDestroyed()
    ).subscribe(() => router.navigate(['/']));
  }

  onSubmit() {
    if (this.isLoading) return;

    this.googleError.set('');
    if (this.signinForm.valid) {
      this.formdata.emit(this.signinForm.getRawValue());
    } else {
      this.signinForm.markAllAsTouched();
    }
  }
}
