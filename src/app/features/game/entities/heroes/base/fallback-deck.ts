import { BaseDeck } from '@feature/game/entities/heroes/base/base-deck';

export class FallbackDeck extends BaseDeck {
  constructor() {
    super([]);
  }
}
