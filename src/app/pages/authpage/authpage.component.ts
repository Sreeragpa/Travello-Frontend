import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Ilogin, ISignup } from '../../core/models/auth.models';
import { AuthService } from '../../core/services/auth.service';
import { ToastService, ToastType } from '../../core/services/toast.service';
import { OtpFormComponent } from '../../shared/widgets/otp-form/otp-form.component';
import { SigninFormComponent } from '../../shared/widgets/signin-form/signin-form.component';
import { SignupFormComponent } from '../../shared/widgets/signup-form/signup-form.component';

@Component({
  selector: 'app-authpage',
  templateUrl: './authpage.component.html',
  styleUrl: './authpage.component.css',
  imports: [SigninFormComponent, SignupFormComponent, OtpFormComponent]
})
export class AuthpageComponent {
  readonly isSignup: boolean;
  readonly isOtpSend = signal(false);
  readonly isLoading = signal(false);
  readonly email = signal('');
  readonly signinError = signal('');
  readonly signupError = signal('');
  readonly otpError = signal('');

  constructor(
    route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.isSignup = route.snapshot.routeConfig?.path === 'signup';
  }

  signin(data: Ilogin) {
    this.isLoading.set(true);
    this.signinError.set('');

    this.authService.login(data).pipe(
      finalize(() => this.isLoading.set(false))
    ).subscribe({
      next: () => this.router.navigate(['/']),
      error: ({ error }) => {
        if (error?.message === 'USER_NOT_VERIFIED') {
          this.showVerification(data.email);
        } else {
          this.signinError.set(error?.message === 'INVALID_CREDENTIALS'
            ? 'That email or password is incorrect.'
            : 'Could not sign in. Please try again.');
        }
      }
    });
  }

  signup(data: ISignup) {
    this.isLoading.set(true);
    this.signupError.set('');

    this.authService.signup(data).pipe(
      finalize(() => this.isLoading.set(false))
    ).subscribe({
      next: (response) => {
        if (response?.status === 'success') {
          this.showVerification(data.email);
        } else {
          this.signupError.set('Could not create your account. Please try again.');
        }
      },
      error: ({ error }) => {
        this.signupError.set(error?.message === 'EMAIL_ALREADY_EXISTS'
          ? 'An account already exists for this email.'
          : 'Could not create your account. Please try again.');
      }
    });
  }

  verifyOtp(otp: string) {
    this.isLoading.set(true);
    this.otpError.set('');

    this.authService.verifyOtp({ email: this.email(), otp }).pipe(
      finalize(() => this.isLoading.set(false))
    ).subscribe({
      next: (response) => {
        if (response) {
          this.signinError.set('');
          this.isOtpSend.set(false);
          this.toastService.showToast('Email verified. You can now sign in.', ToastType.Normal);
          this.router.navigate(['/signin']);
        }
      },
      error: ({ error }) => {
        this.otpError.set(error?.message || 'Could not verify your email. Please try again.');
      }
    });
  }

  private showVerification(email: string) {
    this.email.set(email);
    this.otpError.set('');
    this.isOtpSend.set(true);
  }
}
