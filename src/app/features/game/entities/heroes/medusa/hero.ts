import { BaseHero } from '@feature/game/entities/heroes/base/base-hero';
import { MedusaDeck } from '@feature/game/entities/heroes/medusa/deck';
import { MedusaSidekick } from '@feature/game/entities/heroes/medusa/sidekicks';

import type { TGetMapHero } from '@core/shared/types';

export class MedusaHero extends BaseHero {
  protected override deck: MedusaDeck;
  protected override sidekicks: MedusaSidekick[] = [];

  constructor(fighterProps: TGetMapHero) {
    super({ hp: 16 }, fighterProps);

    this.deck = new MedusaDeck();
  }

  public async generateHarpies() {
    const cb = async (payload: TGetMapHero) => {
      const data = await MedusaSidekick.setup(payload);

      this.sidekicks.push(data);
    }

    await Promise.all(
      Array(3)
        .fill(null)
        .map((_, index) => cb({} as TGetMapHero))
    )
  }

  public static override async setup(fighterProps: TGetMapHero) {
    const instance = new MedusaHero(fighterProps);
    await instance.loadModel();

    return instance;
  }

  applyPassiveAbility(): void {}
}
