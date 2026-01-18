// Entities
import { ModelEntity } from '@feature/game/entities/model.entity';
// Const
import { MAP_HERO_MODEL_SCALE } from '@feature/game/ground/shared/const';
// Types
import type { TGetMapHero } from '@core/services/shared/types';
import type { IHeroUserData } from '@feature/game/types/map';

const HERO = {
  TEMP_MOVE_STEPS: 100
}

export class HeroEntity {
  public model!: ModelEntity;

  constructor(
    private readonly heroProperties: TGetMapHero,
  ) {}

  public async loadModel() {
    this.model = await ModelEntity.setup(this.heroProperties, { scale: MAP_HERO_MODEL_SCALE });

    (this.model.userData as IHeroUserData) = {
      type: 'HERO',
      id: 0,
      key: this.heroProperties.key,
      attach: { cellId: this.heroProperties.attach.cellId },
    };
  }

  public static async setup(payload: TGetMapHero) {
    const instance = new HeroEntity(payload);

    await instance.loadModel();
    return instance;
  }

  public getHeroPositionCell() {
    return (this.model.userData as IHeroUserData).attach.cellId;
  }

  public changeHeroPositionCell(cellId: number) {
    (this.model.userData as IHeroUserData).attach.cellId = cellId;
  }

  public getHeroPossibleMoveSteps() {
    return HERO.TEMP_MOVE_STEPS;
  }
}
