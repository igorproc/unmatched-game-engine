import { Scene, AmbientLight, DirectionalLight } from 'three';

interface IDefaultMapLight {
  ambient: AmbientLight;
  directional: DirectionalLight;
  additionalDirectional: DirectionalLight;
  topDirectional: DirectionalLight;
  sideDirectional: DirectionalLight;
}

export class LightningManager {
  public defaultLightMap: Partial<IDefaultMapLight> = {};

  constructor(private readonly scene: Scene) {
    this.createBoardLight();
  }

  private createBoardLight() {
    this.defaultLightMap.ambient = new AmbientLight(0xffffff, 1.0);
    this.scene.add(this.defaultLightMap.ambient);

    const directionalLight = new DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(10, 30, 15);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 150;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;

    this.defaultLightMap.directional = directionalLight;
    this.scene.add(directionalLight);

    const additionalDirectionalLight = new DirectionalLight(0xffffff, 0.6);
    additionalDirectionalLight.position.set(-15, 25, -10);

    this.defaultLightMap.additionalDirectional = additionalDirectionalLight;
    this.scene.add(additionalDirectionalLight);

    const topLight = new DirectionalLight(0xffffff, 0.8);
    topLight.position.set(0, 40, 0);

    this.defaultLightMap.topDirectional = topLight;
    this.scene.add(topLight);

    const sideLight = new DirectionalLight(0xffffff, 0.5);
    sideLight.position.set(20, 15, 0);

    this.defaultLightMap.sideDirectional = sideLight;
    this.scene.add(sideLight);
  }
}
