import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingApiService } from '../../../core/services/booking-api';
import { LoyaltyApiService } from '../../../core/services/loyalty-api';
import { AuthService } from '../../../core/auth/auth';
import { PaymentMethod } from '../../../core/models/booking.model';

declare var Razorpay: any;

@Component({
  selector: 'app-guest-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.html',
  styleUrl: './booking.css'
})
export class GuestBooking implements OnInit {
  private route      = inject(ActivatedRoute);
  private router     = inject(Router);
  private bookingApi = inject(BookingApiService);
  private loyaltyApi = inject(LoyaltyApiService);
  auth               = inject(AuthService);

  roomId    = 0;
  hotelId   = 0;
  amount    = 0;
  checkIn   = '';
  checkOut  = '';

  paymentMethod: PaymentMethod = 'UPI';
  redeemPoints = false;
  loyaltyBal   = signal('0');
  processing   = signal(false);
  errorMsg     = signal('');
  today        = new Date().toISOString().split('T')[0];

  paymentMethods: PaymentMethod[] = ['UPI', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'WALLET'];

  ngOnInit() {
    const p = this.route.snapshot.queryParamMap;
    this.roomId   = Number(p.get('roomId'))  || 0;
    this.hotelId  = Number(p.get('hotelId')) || 0;
    this.amount   = Number(p.get('amount'))  || 0;
    this.checkIn  = p.get('checkIn')  || '';
    this.checkOut = p.get('checkOut') || '';

    this.loyaltyApi.getBalance().subscribe(b => this.loyaltyBal.set(b));
  }

  private loadRazorpayScript(): Promise<boolean> {
    return new Promise(resolve => {
      if (typeof Razorpay !== 'undefined') { resolve(true); return; }
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload  = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  async pay() {
    if (!this.checkIn || !this.checkOut) {
      this.errorMsg.set('Please select check-in and check-out dates.'); return;
    }
    if (new Date(this.checkIn) >= new Date(this.checkOut)) {
      this.errorMsg.set('Check-out must be after check-in.'); return;
    }
    this.errorMsg.set('');
    this.processing.set(true);

    const loaded = await this.loadRazorpayScript();
    if (!loaded) {
      this.errorMsg.set('Failed to load payment gateway. Please try again.');
      this.processing.set(false); return;
    }

    this.bookingApi.createOrder({
      userId:        this.auth.userId()!,
      roomId:        this.roomId,
      hotelId:       this.hotelId,
      checkInDate:   this.checkIn,
      checkOutDate:  this.checkOut,
      amount:        this.amount,
      paymentMethod: this.paymentMethod
    }).subscribe({
      next: (order) => {
        const options = {
          key:      order.keyId,
          amount:   order.amount,
          currency: order.currency,
          order_id: order.razorpayOrderId,
          name:     'SmartHotel Booking',
          description: `Room ${order.roomId} · Hotel ${order.hotelId}`,
          handler: (response: any) => {
            this.bookingApi.confirmBooking({
              userId:           order.userId,
              roomId:           order.roomId,
              hotelId:          order.hotelId,
              checkInDate:      order.checkInDate,
              checkOutDate:     order.checkOutDate,
              amount:           order.amount,
              paymentMethod:    order.paymentMethod,
              razorpayOrderId:   response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              redeemPoints:      this.redeemPoints
            }).subscribe({
              next: () => {
                this.processing.set(false);
                this.router.navigate(['/guest/my-bookings']);
              },
              error: () => {
                this.errorMsg.set('Payment captured but booking confirmation failed. Contact support.');
                this.processing.set(false);
              }
            });
          },
          modal: { ondismiss: () => this.processing.set(false) },
          prefill: { name: this.auth.userName() ?? '' },
          theme: { color: '#e94560' }
        };
        new Razorpay(options).open();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || 'Failed to create payment order.');
        this.processing.set(false);
      }
    });
  }
}
