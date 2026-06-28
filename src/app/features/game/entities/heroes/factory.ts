// Entities
import { MedusaHero } from '@feature/game/entities/heroes/medusa/hero';
import { BaseHero } from '@feature/game/entities/heroes/base/base-hero';
import { FallbackHero } from '@feature/game/entities/heroes/base/fallback-hero';
// Types
import type { TGetMapHero } from '@core/shared/types';
import { EHeroKeys } from '@feature/game/shared/types';

export class HeroFactory {
  private readonly HERO_MAP = {
    [EHeroKeys.MEDUSA]: MedusaHero,
  };

  public static async createHero(payload: TGetMapHero, key?: EHeroKeys): Promise<BaseHero> {
    const instance = new HeroFactory();
    if (!key || !instance.HERO_MAP[key]) {
      return FallbackHero.setup(payload);
    }

    return instance.HERO_MAP[key].setup(payload);
  }
}
