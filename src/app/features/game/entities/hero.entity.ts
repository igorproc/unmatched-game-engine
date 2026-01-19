// Entities
import { ModelEntity } from '@feature/game/entities/model.entity';
// Const
import { MAP_HERO_MODEL_SCALE, DEFAULT_HERO_MODEL_CELL_POSITION } from '@feature/game/shared/const';
// Types
import type { TGetMapHero } from '@core/shared/types';
import type { IHeroUserData } from '@feature/game/types/map';

const HERO = {
  TEMP_MOVE_STEPS: 100
}

export class HeroEntity {
  public model!: ModelEntity;
  public heroData!: IHeroUserData;

  constructor(
    private readonly heroProperties: TGetMapHero,
  ) {}

  public async loadModel() {
    this.model = await ModelEntity.setup(
      this.heroProperties,
      { scale: this.heroProperties?.scale || MAP_HERO_MODEL_SCALE }
    );
    this.heroData = {
      type: 'HERO',
      id: 0,
      key: this.heroProperties.key,
      attach: { cellId: this.heroProperties.attach.cellId },
    };

    (this.model.userData as IHeroUserData) = this.heroData;
  }

  public static async setup(payload: TGetMapHero) {
    const instance = new HeroEntity(payload);

    await instance.loadModel();
    return instance;
  }

  public getHeroPositionCell() {
    return this.heroData.attach.cellId;
  }

  public changeHeroPositionCell(cellId: number) {
    this.heroData.attach.cellId = cellId;
    (this.model.userData as IHeroUserData).attach.cellId = cellId;
  }

  public getHeroPossibleMoveSteps() {
    return HERO.TEMP_MOVE_STEPS;
  }

  public setModelPositionInCell() {
    const position = this.heroProperties.position

    this.model.position.set(
      position?.cell?.x ?? DEFAULT_HERO_MODEL_CELL_POSITION.x,
      position?.cell?.y ?? DEFAULT_HERO_MODEL_CELL_POSITION.y,
      position?.cell?.z ?? DEFAULT_HERO_MODEL_CELL_POSITION.z,
    )
  }
}
