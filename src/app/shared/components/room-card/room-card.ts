import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Room } from '../../../core/models/room.model';

@Component({
  selector: 'app-room-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './room-card.html',
  styleUrl: './room-card.css'
})
export class RoomCard {
  @Input({ required: true }) room!: Room;
  /** Emits the room when "Book Now" is clicked. */
  @Output() book = new EventEmitter<Room>();
}
