import { Component, EventEmitter, Input, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ISignup } from '../../../core/models/auth.models';
import { confirmPasswordValidator } from '../../validators/passwordValidator';

@Component({
  selector: 'app-signup-form',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './signup-form.component.html',
  styleUrl: '../auth-form.css'
})
export class SignupFormComponent {
  @Output() fromData = new EventEmitter<ISignup>();
  @Input() error = '';
  @Input() isLoading = false;

  readonly signupForm;

  constructor(fb: FormBuilder) {
    this.signupForm = fb.nonNullable.group({
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(18)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmpassword: ['', [Validators.required, Validators.minLength(8), confirmPasswordValidator]]
    });

    const { password, confirmpassword } = this.signupForm.controls;
    password.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      confirmpassword.updateValueAndValidity({ emitEvent: false, onlySelf: true });
    });
  }

  onSubmit() {
    if (this.isLoading) return;

    if (this.signupForm.valid) {
      this.fromData.emit(this.signupForm.getRawValue());
    } else {
      this.signupForm.markAllAsTouched();
    }
  }
}
