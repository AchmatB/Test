import { Component, Input } from '@angular/core';

@Component({
  selector: 'character-points',
  standalone: true,
  template: `
    <div>
      <div>
        Character stats: <span>{{ availablePoints }}</span> points
      </div>
      <div>
        <button (click)="decrement('strength')" [disabled]="strength === 0">-</button>
        <input type="number" step="1" readonly [value]="strength" />
        <button (click)="increment('strength')" [disabled]="availablePoints === 0">+</button>
        Strength
      </div>
      <div>
        <button (click)="decrement('speed')" [disabled]="speed === 0">-</button>
        <input type="number" step="1" readonly [value]="speed" />
        <button (click)="increment('speed')" [disabled]="availablePoints === 0">+</button>
        Speed
      </div>
    </div>
  `,
  styles: [`
    input {
      width: 50px;
      text-align: center;
    }
  `]
})
export class CharacterPoints {
  @Input() totalPoints: number = 5;
  
  strength: number = 0;
  speed: number = 0;
  
  get availablePoints(): number {
    return this.totalPoints - this.strength - this.speed;
  }
  
  increment(attribute: 'strength' | 'speed'): void {
    if (this.availablePoints > 0) {
      if (attribute === 'strength') {
        this.strength++;
      } else {
        this.speed++;
      }
    }
  }
  
  decrement(attribute: 'strength' | 'speed'): void {
    if (attribute === 'strength' && this.strength > 0) {
      this.strength--;
    } else if (attribute === 'speed' && this.speed > 0) {
      this.speed--;
    }
  }
}
