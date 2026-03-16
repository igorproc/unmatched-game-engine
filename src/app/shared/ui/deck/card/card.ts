import { Component, Input } from '@angular/core';
import type { IAbilityCard } from '@feature/game/shared/types';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [],
  templateUrl: './card.html',
  styleUrl: './card.scss',
})
export class Card {
  @Input({ required: true }) card!: IAbilityCard;
}
