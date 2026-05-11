import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { RedemptionRecord } from '../models/loyalty.model';

@Injectable({ providedIn: 'root' })
export class LoyaltyApiService {

  private http = inject(HttpClient);
  private BASE = `${environment.apiUrl}/api/loyalty`;

  getBalance() {
  return this.http.get(`${this.BASE}/balance`, { responseType: 'text' });
}

  getHistory() {
    return this.http.get<RedemptionRecord[]>(`${this.BASE}/history`);
  }
}
