// Types
import type { TGetMapHero } from '@core/shared/types';
import type { IHeroUserData } from '@feature/game/types/map';

const HERO = {
  TEMP_MOVE_STEPS: 100
}

export class HeroEntity {
  public heroData!: IHeroUserData;

  constructor(
    private readonly heroProperties: TGetMapHero,
  ) {
    this.heroData = {
      type: 'HERO',
      id: 0,
      key: this.heroProperties.key,
      attach: { cellId: this.heroProperties.attach.cellId },
    };
  }

  public static async setup(payload: TGetMapHero) {
    const instance = new HeroEntity(payload);
    return instance;
  }

  public getHeroPositionCell() {
    return this.heroData.attach.cellId;
  }

  public changeHeroPositionCell(cellId: number) {
    this.heroData.attach.cellId = cellId;
  }

  public getHeroPossibleMoveSteps() {
    return HERO.TEMP_MOVE_STEPS;
  }

  public getHeroKey() {
    return this.heroData.key;
  }
}
