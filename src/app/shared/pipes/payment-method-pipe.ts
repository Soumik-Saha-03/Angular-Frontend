import { Pipe, PipeTransform } from '@angular/core';
import { PaymentMethod } from '../../core/models/booking.model';

const METHOD_LABELS: Record<PaymentMethod, string> = {
  CREDIT_CARD:  'Credit Card',
  DEBIT_CARD:   'Debit Card',
  UPI:          'UPI',
  NET_BANKING:  'Net Banking',
  WALLET:       'Wallet'
};

const METHOD_ICONS: Record<PaymentMethod, string> = {
  CREDIT_CARD:  '💳',
  DEBIT_CARD:   '💳',
  UPI:          '📱',
  NET_BANKING:  '🏦',
  WALLET:       '👛'
};

@Pipe({ name: 'paymentMethod', standalone: true })
export class PaymentMethodPipe implements PipeTransform {
  /**
   * @param value  PaymentMethod enum value
   * @param mode   'label' (default) returns human-readable text
   *               'icon'  returns the emoji icon
   *               'full'  returns icon + label
   */
  transform(value: PaymentMethod | string, mode: 'label' | 'icon' | 'full' = 'label'): string {
    if (!value) return '';
    const key = value as PaymentMethod;
    const label = METHOD_LABELS[key] ?? value;
    const icon  = METHOD_ICONS[key]  ?? '💰';
    if (mode === 'icon')  return icon;
    if (mode === 'full')  return `${icon} ${label}`;
    return label;
  }
}
