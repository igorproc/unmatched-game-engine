// Node Deps
import { Mesh, MeshStandardMaterial } from 'three';
import { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
// Utils
import { ModelLoader } from '@shared/utils/model';
// Const
import { MAP_HERO_MODEL_SCALE } from '@feature/game/ground/shared/const';
// Types
import type { TGetMapHero } from '@core/services/shared/types';

export class HeroModelEntity extends Mesh {
  private readonly modelLoader: ModelLoader;
  private model?: GLTF;

  constructor(
    private readonly heroProperties: TGetMapHero,
  ) {
    super();

    this.userData = heroProperties;
    this.modelLoader = new ModelLoader([heroProperties]);
  }

  public static async setup(payload: TGetMapHero) {
    const instance = new HeroModelEntity(payload);
    await instance.loadModel();
    instance.initModel();

    return instance;
  }

  public async loadModel() {
    this.model = await this.modelLoader.getModel(this.heroProperties);
  }

  public initModel() {
    if (!this.model?.scene) {
      return;
    }
    const scene = this.model.scene;

    this.material = new MeshStandardMaterial({ color: 'red' });

    scene.scale.set(MAP_HERO_MODEL_SCALE.x, MAP_HERO_MODEL_SCALE.y, MAP_HERO_MODEL_SCALE.z);
    // scene.rotation.set(0, 0, 0);
    // scene.position.set(0, 0, 0);
    scene.lookAt(0, 0, 0);

    this.add(this.model.scene);
  }
}
