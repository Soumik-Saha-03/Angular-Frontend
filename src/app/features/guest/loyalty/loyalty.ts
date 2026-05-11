import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { LoyaltyApiService } from '../../../core/services/loyalty-api';
import { RedemptionRecord } from '../../../core/models/loyalty.model';

@Component({
  selector: 'app-guest-loyalty',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loyalty.html',
  styleUrl: './loyalty.css'
})
export class GuestLoyalty implements OnInit {
  private loyaltyApi = inject(LoyaltyApiService);

  balance = signal<string>('0');
  history = signal<RedemptionRecord[]>([]);
  loading = signal(true);

  ngOnInit() {
  forkJoin({
    // Important: Ensure getBalance() in your service uses { responseType: 'text' }
    balance: this.loyaltyApi.getBalance(),
    history: this.loyaltyApi.getHistory()
  }).subscribe({
    next: ({ balance, history }) => {
      // 1. Log the raw string to verify it's arriving
      console.log('Raw balance string:', balance);

      // 2. Extract the number using Regex
      // This looks for "Points Balance:" followed by any number of spaces, then captures the digits
      const match = balance.match(/Points Balance:\s*(\d+)/);
      
      if (match && match[1]) {
        this.balance.set(match[1]); // Sets to "100"
      } else {
        console.warn('Could not parse points from string, defaulting to 0');
        this.balance.set('0');
      }

      this.history.set(history);
      this.loading.set(false);
    },
    error: (err) => {
      console.error('Loyalty fetch failed:', err);
      this.loading.set(false);
    }
  });
}
}
