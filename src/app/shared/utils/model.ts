import * as THREE from 'three';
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
