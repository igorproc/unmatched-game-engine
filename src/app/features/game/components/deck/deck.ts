import { Component, Input } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Card } from '@shared/ui/deck/card/card';
import type { IAbilityCard } from '@feature/game/shared/types';

@Component({
  selector: 'app-deck',
  standalone: true,
  imports: [NgFor, NgIf, Card],
  templateUrl: './deck.html',
  styleUrl: './deck.scss',
})
export class Deck {
  @Input() cards: IAbilityCard[] = [];
  @Input() playerName = '';
}
