import { MockDeck } from '@feature/game/entities/heroes/mock.deck';
import type { IAbilityCard, IDeckDefinition } from '@feature/game/shared/types';

export abstract class BaseDeck {
  private readonly deckManager: MockDeck;
  public readonly handDeck: IAbilityCard[];

  protected constructor(deck: IDeckDefinition[]) {
    this.deckManager = new MockDeck(deck);
    this.handDeck = this.deckManager.getCards(4);
  }

  public getDeck() {
    return this.handDeck;
  }

  public getCards(count = 1) {
    return this.deckManager.getCards(count);
  }
}
