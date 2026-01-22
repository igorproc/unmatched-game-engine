import { IDeckDefinition, IAbilityCard } from '@feature/game/shared/types';

function createCards(payload: IAbilityCard, count: number): IAbilityCard[] {
  return Array(count).fill(payload);
}

export class MockDeck {
  private deck: IAbilityCard[];

  constructor(data: IDeckDefinition[]) {
    this.deck = data
      .reduce(
        (acc: IAbilityCard[], data) => acc = [...acc, ...createCards(data.card, data.count)],
        [],
      );

    this.shuffle();
  }

  private shuffle() {
    this.deck = this.deck.sort(() => Math.random() - 0.5);
  }

  public getCards(count = 1) {
    if (count > this.deck.length) {
      return [];
    }

    return this.deck.slice(0, count) || [];
  }
}
