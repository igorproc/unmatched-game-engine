import { HeroEntity } from '@feature/game/entities/hero.entity';
import type { TGetMapHero } from '@core/shared/types';

export interface IBaseFigtherEntityProperties {
  hp: number;
}

interface IBaseFigtherEntityState {
  hp: { current: number; max: number };
  isAlive: boolean;
}

export abstract class BaseFighter extends HeroEntity {
  private state: IBaseFigtherEntityState;

  protected constructor(properties: IBaseFigtherEntityProperties, fighterProps: TGetMapHero) {
    super(fighterProps);

    this.state = {
      hp: { current: properties.hp, max: properties.hp },
      isAlive: true,
    };
  }

  protected onDeath() {
    this.state.hp.current = 0;
    this.state.isAlive = false;
  }

  public getHeroHp() {
    return this.state.hp;
  }

  public takeDamage(amount: number) {
    const { current } = this.getHeroHp();
    if (Math.max(0, current - amount)) {
      return;
    }

    this.onDeath();
  }
}
