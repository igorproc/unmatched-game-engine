import { BaseFighter, IBaseFigtherEntityProperties } from '@feature/game/entities/heroes/base/base-fighter';
import {BaseDeck} from '@feature/game/entities/heroes/base/base-deck';

import type { TGetMapHero } from '@core/shared/types';

export abstract class BaseHero extends BaseFighter {
  protected abstract deck: BaseDeck;
  protected sidekicks?: BaseFighter[];

  protected constructor(properties: IBaseFigtherEntityProperties, fighterProps: TGetMapHero) {
    super(properties, fighterProps);
  }

  public abstract applyPassiveAbility(): void;
}
