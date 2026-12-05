import { Component, ElementRef, EventEmitter, Input, Output, QueryList, signal, ViewChildren } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-otp-form',
  imports: [ReactiveFormsModule],
  templateUrl: './otp-form.component.html',
  styleUrls: ['../auth-form.css', './otp-form.component.css']
})
export class OtpFormComponent {
  @Input({ required: true }) email!: string;
  @Input() error = '';
  @Input() isLoading = false;
  @Output() formData = new EventEmitter<string>();

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  readonly otpForm;
  readonly otpControls;
  readonly otpTimer = signal(60);
  private intervalId?: ReturnType<typeof setInterval>;

  constructor(fb: FormBuilder) {
    const controls = Array.from({ length: 6 }, () =>
      fb.nonNullable.control('', [Validators.required, Validators.pattern(/^[0-9a-z]$/i)])
    );
    this.otpForm = fb.group({ otp: fb.array(controls) });
    this.otpControls = this.otpForm.controls.otp.controls;
  }

  ngOnInit() {
    this.intervalId = setInterval(() => {
      this.otpTimer.update(remaining => remaining - 1);
      if (this.otpTimer() === 0) clearInterval(this.intervalId);
    }, 1000);
  }

  ngAfterViewInit() {
    this.otpInputs.first.nativeElement.focus();
  }

  ngOnDestroy() {
    clearInterval(this.intervalId);
  }

  onSubmit() {
    if (this.otpForm.valid && !this.isLoading) {
      this.formData.emit(this.otpForm.getRawValue().otp.join(''));
    }
  }

  moveFocus(event: KeyboardEvent, index: number) {
    if (this.otpControls[index].valid && /^[0-9a-z]$/i.test(event.key)) {
      this.otpInputs.get(index + 1)?.nativeElement.focus();
    } else if (event.key === 'Backspace') {
      this.otpInputs.get(index - 1)?.nativeElement.focus();
    }
  }

  pasteCode(event: ClipboardEvent) {
    const code = event.clipboardData?.getData('text').trim();
    if (!code || !/^[0-9a-z]{6}$/i.test(code)) return;

    event.preventDefault();
    this.otpForm.controls.otp.setValue(Array.from(code));
    this.otpInputs.last.nativeElement.focus();
  }
}
