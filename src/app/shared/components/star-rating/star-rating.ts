import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './star-rating.html',
  styleUrl: './star-rating.css'
})
export class StarRating {
  @Input() rating   = 0;
  @Input() max      = 5;
  @Input() editable = false;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Output() ratingChange = new EventEmitter<number>();

  hovered = 0;

  get stars(): number[] {
    return Array.from({ length: this.max }, (_, i) => i + 1);
  }

  getClass(star: number): string {
    const filled = this.editable
      ? star <= (this.hovered || this.rating)
      : star <= Math.round(this.rating);
    return filled ? 'filled' : 'empty';
  }

  onHover(star: number)  { if (this.editable) this.hovered = star; }
  onLeave()              { if (this.editable) this.hovered = 0; }
  onClick(star: number)  { if (this.editable) { this.rating = star; this.ratingChange.emit(star); } }
}
