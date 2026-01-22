import { BaseFighter } from '@feature/game/entities/heroes/base/base-fighter';
import {TGetMapHero} from '@core/shared/types';

export class MedusaSidekick extends BaseFighter {
  constructor(payload: TGetMapHero) {
    super({ hp: 1 }, payload);
  }

  protected override onDeath() {
    if (!this.model) {
      return;
    }

    this.model.visible = false;
  }

  public static override async setup(payload: TGetMapHero): Promise<MedusaSidekick> {
    const instance = new MedusaSidekick(payload);
    await instance.loadModel();

    return instance;
  }
}
