import * as THREE from 'three';
import { GUI } from 'lil-gui';
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

interface ILoadModelOptions {
  key: string
  path: string
}

export class ModelLoader {
  private readonly loader = new GLTFLoader()

  private modelsProperties: ILoadModelOptions[]
  private modelsMap: Record<string, GLTF> = {}

  constructor(payload: ILoadModelOptions[]) {
    this.modelsProperties = payload

    this.loader.setMeshoptDecoder(MeshoptDecoder)
  }

  private async loadAsset(payload: ILoadModelOptions) {
    if (this.modelsMap[payload.key]) {
      return
    }

    try {
      const model = await this.loader.loadAsync(payload.path)
      if (!model.scene) {
        return
      }


      this.modelsMap[payload.key] = model
    } catch (error) {
      console.error(`[ModelLoader] loadAsset error: ${payload.path}]`)
      console.error(error)
    }
  }

  public static async initLoad(payload: ILoadModelOptions[]) {
    const instance = new ModelLoader(payload)
    await instance.loadModelsList()

    return instance
  }

  public async loadModelsList() {
    await Promise.all(
      this.modelsProperties.map(payload => this.loadAsset(payload))
    )
  }

  public async getModel(payload: ILoadModelOptions) {
    const model = this.modelsMap[payload.key]
    if (!model) {
      await this.loadAsset(payload)

      return this.modelsMap[payload.key]
    }

    return model
  }
}

export class SyncModelLoader {
  private readonly loader = new GLTFLoader();

  private modelsMap: Record<string, GLTF> = {};

  constructor(
    private readonly modelsProperties: ILoadModelOptions[],
  ) {
    this.loader.setMeshoptDecoder(MeshoptDecoder);

    this.setup();
  }

  private loadAsset(payload: ILoadModelOptions) {
    if (this.modelsMap[payload.key]) {
      return;
    }

    this.loader.load(
      payload.path,
      (data) => {
        if (!data.scene) {
          return;
        }

        this.modelsMap[payload.key] = data;
      }
    )
  }

  private setup() {
    for (const value of this.modelsProperties) {
      this.loadAsset(value);
    }
  }

  public getModel(payload: ILoadModelOptions) {
    if (this.modelsMap[payload.key]) {
      return this.modelsMap[payload.key];
    }

    this.loadAsset(payload);
    return this.modelsMap[payload.key];
  }
}

interface ILoadTextureOptions extends ILoadModelOptions {}

export class TextureLoader {
  private readonly loader = new THREE.TextureLoader()

  private textureMap: Record<string, THREE.Texture<HTMLImageElement>> = {}

  constructor(
    private readonly textureProperties: ILoadTextureOptions[]
  ) {}

  private async loadTexture(payload: ILoadTextureOptions) {
    try {
      const texture = await this.loader.loadAsync(payload.path);
      if (!texture) {
        return;
      }

      this.textureMap[payload.key] = texture;
    } catch (error) {
      console.error(`[Texture] loadAsset error: ${payload.path}]`);
      console.error(error);
    }
  }

  private async loadAllTextures() {
    await Promise.all(
      this.textureProperties.map(props => this.loadTexture(props))
    );
  }

  public static async initLoad(
    payload: ILoadTextureOptions[]
  ) {
    const instance = new TextureLoader(payload);
    await instance.loadAllTextures();

    return instance;
  }

  public async getTexture(
    payload: ILoadTextureOptions
  ) {
    if (this.textureMap[payload.key]) {
      return this.textureMap[payload.key];
    }

    await this.loadTexture(payload)
    return this.textureMap[payload.key];
  }
}

interface IGuiHelperOptions {
  title?: string
}

type TPresetKeysUnion = 'vector_position' | 'vector_rotation' | 'vector_scale' | 'color'

export class GuiHelper extends GUI {
  private readonly presets: Record<string, TPresetKeysUnion[]> = {
    cell: ['vector_position', 'vector_rotation', 'vector_scale', 'color'],
    hero: ['vector_position', 'vector_rotation', 'vector_scale'],
  }

  constructor(config: IGuiHelperOptions) {
    super(config);
  }

  private createVectorControls(
    parent: GUI,
    target: THREE.Mesh['position'] | THREE.Mesh['rotation'] | THREE.Mesh['scale'],
    label?: string,
    step: number = 0.1,
    min?: number,
    max?: number,
  ) {
    const sub = parent.addFolder(label || 'position');
    const cb = (property: 'x' | 'y' | 'z') => {
      const option = sub.add(target, property).step(step);

      if (min) {
        option.min(min);
      }
      if (max) {
        option.max(max);
      }
    }

    cb('x');
    cb('y');
    cb('z');
  }

  private createColorControls(
    parent: GUI,
    target: THREE.Mesh,
    label: string = 'color',
  ) {
    if (!target.material || !('color' in target.material)) {
      return;
    }

    const sub = parent.addFolder(label);
    sub
      .addColor(target.material, 'color')
      .name('base')
      .onChange((value: string) => {
        (target.material as THREE.MeshStandardMaterial).color.set(value);
      });
  }

  public addModelControlsByPreset(
    key: keyof typeof this.presets,
    target: THREE.Mesh,
    parent?: GUI,
    title?: string,
  ) {
    const preset = this.presets[key];
    if (!preset) {
      return;
    }

    const folder = (parent ? parent : this)
      .addFolder(title || `${key}-${Object.values(target.userData).join('-')}`);

    this.createVectorControls(folder, target.position, 'position');
    this.createVectorControls(folder, target.scale, 'scale');
    this.createVectorControls(folder, target.rotation, 'rotation', 0.5, 0, 360);
    this.createColorControls(folder, target);
  }
}
