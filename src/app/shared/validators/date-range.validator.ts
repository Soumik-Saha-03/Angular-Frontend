import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Cross-field validator for a FormGroup containing `checkIn` and `checkOut` controls.
 *
 * Usage:
 *   this.form = this.fb.group({
 *     checkIn:  ['', Validators.required],
 *     checkOut: ['', Validators.required]
 *   }, { validators: dateRangeValidator('checkIn', 'checkOut') });
 */
export function dateRangeValidator(
  checkInKey  = 'checkIn',
  checkOutKey = 'checkOut'
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const checkIn  = group.get(checkInKey)?.value  as string;
    const checkOut = group.get(checkOutKey)?.value as string;

    if (!checkIn || !checkOut) return null;

    const inDate  = new Date(checkIn);
    const outDate = new Date(checkOut);
    const today   = new Date();
    today.setHours(0, 0, 0, 0);

    const errors: ValidationErrors = {};

    if (inDate < today) {
      errors['checkInPast'] = { message: 'Check-in date cannot be in the past.' };
    }

    if (outDate <= inDate) {
      errors['checkOutBeforeCheckIn'] = { message: 'Check-out must be after check-in.' };
    }

    const diffMs   = outDate.getTime() - inDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    if (diffDays > 30) {
      errors['stayTooLong'] = { message: 'Maximum stay duration is 30 nights.' };
    }

    return Object.keys(errors).length ? errors : null;
  };
}

/**
 * Standalone control-level validator: check-in must not be in the past.
 * Apply directly to a single FormControl.
 */
export function notPastDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const date  = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today ? { pastDate: { message: 'Date cannot be in the past.' } } : null;
  };
}
