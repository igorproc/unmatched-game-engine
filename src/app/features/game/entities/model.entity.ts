// Node Deps
import { Mesh } from 'three';
import { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
// Utils
import { ModelLoader } from '@shared/utils/model';
// Types
import { IAxisPositions, IGetMapAsset } from '@core/services/shared/types';

interface IGameModelEntityConfig {
  scale?: Required<IAxisPositions>,
}

export class ModelEntity extends Mesh {
  private readonly modelLoader: ModelLoader;
  private model?: GLTF;

  constructor(
    private readonly modelProperties: IGetMapAsset,
    private readonly config: IGameModelEntityConfig,
  ) {
    super();

    this.userData = modelProperties;
    this.modelLoader = new ModelLoader([modelProperties]);
  }

  public static async setup(payload: IGetMapAsset, config: IGameModelEntityConfig) {
    const instance = new ModelEntity(payload, config);
    await instance.loadModel();
    instance.initModel();

    return instance;
  }

  public async loadModel() {
    this.model = await this.modelLoader.getModel(this.modelProperties);
  }

  private scaleModel() {
    const scale = this.config?.scale;

    this.scale.x = scale?.x || 1;
    this.scale.y = scale?.y || 1;
    this.scale.z = scale?.z || 1;
  }

  public initModel() {
    if (!this.model?.scene) {
      return;
    }

    this.scaleModel();
    this.add(this.model.scene);
  }
}
