import { BaseHero } from '@feature/game/entities/heroes/base/base-hero';
import { FallbackDeck } from '@feature/game/entities/heroes/base/fallback-deck';

import type { TGetMapHero } from '@core/shared/types';

export class FallbackHero extends BaseHero {
  protected override deck: FallbackDeck;

  constructor(fighterProps: TGetMapHero) {
    super({ hp: 10 }, fighterProps);
    this.deck = new FallbackDeck();
  }

  public static override async setup(fighterProps: TGetMapHero) {
    return new FallbackHero(fighterProps);
  }

  applyPassiveAbility(): void {}
}
