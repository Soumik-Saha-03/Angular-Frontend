import { Pipe, PipeTransform } from '@angular/core';
import { BookingStatus } from '../../core/models/booking.model';

const STATUS_LABELS: Record<BookingStatus, string> = {
  CONFIRMED:    'Confirmed',
  CHECKED_IN:   'Checked In',
  CHECKED_OUT:  'Checked Out',
  REVIEWED:     'Reviewed',
  NOT_REVIEWED: 'Awaiting Review',
  CANCELLED:    'Cancelled'
};

const STATUS_CLASSES: Record<BookingStatus, string> = {
  CONFIRMED:    'confirmed',
  CHECKED_IN:   'checkin',
  CHECKED_OUT:  'checkout',
  REVIEWED:     'reviewed',
  NOT_REVIEWED: 'not-reviewed',
  CANCELLED:    'cancelled'
};

@Pipe({ name: 'bookingStatus', standalone: true })
export class BookingStatusPipe implements PipeTransform {
  /**
   * @param value  BookingStatus enum value
   * @param mode   'label' (default) returns human-readable text
   *               'class' returns the CSS badge class
   */
  transform(value: BookingStatus | string, mode: 'label' | 'class' = 'label'): string {
    if (!value) return '';
    const key = value as BookingStatus;
    if (mode === 'class') return STATUS_CLASSES[key] ?? '';
    return STATUS_LABELS[key] ?? value;
  }
}
