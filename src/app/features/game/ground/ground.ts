// Node Deps
import {
  Component,
  AfterViewInit,
  ViewChild,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
// Services
import { GameApiService } from '@core/services/game-api.service';
// Models
import { BoardManager } from '@feature/game/ground/models/board.manager';
// Utils
import { ModelLoader, TextureLoader } from '@/shared/utils/model';
// Const
import { MAP_GRID_UNIT_VIEW_SIZE } from '@feature/game/ground/shared/const';
// Types
import type { ElementRef } from '@angular/core';
import type { IGetMapData } from '@core/services/shared/types';

@Component({
  selector: 'game-ground',
  templateUrl: './ground.html',
  styleUrl: './ground.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameGround implements AfterViewInit {
  @ViewChild('groundRender') $canvas!: ElementRef<HTMLCanvasElement>;

  private mapData!: IGetMapData;

  private boardManager!: BoardManager;
  private modelLoader!: ModelLoader;
  private textureLoader!: TextureLoader;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.OrthographicCamera;
  private controls!: OrbitControls;

  constructor(
    private readonly gameApi: GameApiService,
  ) {}

  async ngAfterViewInit() {
    this.mapData = await this.gameApi.getMapData();

    this.modelLoader = await ModelLoader.initLoad(this.mapData.assets);
    this.textureLoader = await TextureLoader.initLoad(this.mapData.textures);
    this.boardManager = new BoardManager(this.mapData);

    await this.init3DGround();

    this.animate();
  }

  private animate() {
    requestAnimationFrame(() => this.animate())

    this.controls.update();
    this.renderer.render(this.scene, this.camera)
  }

  private async init3DGround() {
    // Main Components
    await this.initScene();
    this.initCamera();

    // Light & Shaders
    this.addSceneLight();

    // Textures
    await this.boardManager.drawHeroModels();

    // Models & Decoration
    this.scene.add(this.boardManager.container);

    // Other
    this.tempHelpers();
    // this.tempGrid();
  }

  private tempHelpers() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.scene.add(
      new THREE.AxesHelper(100)
    );
  }

  private tempGrid() {
    this.scene.add(
      new THREE.GridHelper(1000, 400)
    );
  }

  private async initScene() {
    this.scene = new THREE.Scene();

    this.renderer = new THREE.WebGLRenderer({ canvas: this.$canvas.nativeElement, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private initCamera() {
    const frustumSize = 30;
    const aspect = window.innerWidth / window.innerHeight;

    this.camera = new THREE.OrthographicCamera(
      (frustumSize * aspect) / -2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      frustumSize / -2,
      0.1,
      1000,
    );

    this.camera.position.set(0, 50, 0);
    this.camera.lookAt(0, 0, 0);
  }

  private addSceneLight() {
    this.scene.add(new THREE.DirectionalLight('white', .1));

    const directionalLight = new THREE.DirectionalLight('white', 1);
    directionalLight.position.set(5, 5, 5);

    this.scene.add(directionalLight);
  }

  @HostListener('window:resize')
  onResize() {
    const aspect = window.innerWidth / window.innerHeight;
    const frustumSize = 20;

    this.camera.left = (frustumSize * aspect) / -2;
    this.camera.right = (frustumSize * aspect) / 2;
    this.camera.top = frustumSize / 2;
    this.camera.bottom = frustumSize / -2;

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
