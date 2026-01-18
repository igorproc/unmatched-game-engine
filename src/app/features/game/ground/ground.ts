// Node Deps
import {
  Component,
  AfterViewInit,
  ViewChild,
  HostListener,
  ChangeDetectionStrategy,
  NgZone,
} from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
// Services
import { GameApiService } from '@core/services/game-api.service';
// Models
import { BoardManager } from '@feature/game/models/board.manager';
import { LightningManager } from '@feature/game/models/lightning.manager';
import { InteractionManager, Pickable } from '@feature/game/models/interaction.manager';
// Utils
import { ModelLoader, TextureLoader, GuiHelper } from '@/shared/utils/model';
import { BFSAlgoSearchPath } from '@shared/utils/bfs'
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
  private guiHelper!: GuiHelper;
  private interactionManager!: InteractionManager;

  private modelLoader!: ModelLoader;
  private textureLoader!: TextureLoader;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;

  constructor(
    private readonly gameApi: GameApiService,
    private readonly ngZone: NgZone,
  ) {}

  async ngAfterViewInit() {
    this.mapData = await this.gameApi.getMapData();

    this.modelLoader = await ModelLoader.initLoad(this.mapData.assets);
    this.textureLoader = await TextureLoader.initLoad(this.mapData.textures);
    this.boardManager = new BoardManager(this.mapData);
    this.guiHelper = new GuiHelper({});

    await this.init3DGround();

    this.ngZone.runOutsideAngular(() => {
      this.animate();
    });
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

    // Raycaster
    this.initRaycaster();

    // Light & Shaders
    new LightningManager(this.scene);

    // Textures
    await this.boardManager.drawHeroModels();

    // Models & Decoration
    this.scene.add(this.boardManager.container);

    // Other
    this.tempHelpers();
  }

  private tempHelpers() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    // Blocking controls features
    // this.controls.enablePan = false;
    // this.controls.enableRotate = false;
    // Controls zoom config
    // this.controls.enableDamping = true;
    // this.controls.dampingFactor = 0.05;
    // this.controls.minDistance = 15;
    // this.controls.maxDistance = 30;
    // this.controls.maxPolarAngle = Math.PI / 2.1;
    // this.controls.target.set(0, 0, -2);

    // Controls
    const cellFolder = this.guiHelper.addFolder('Cells')
    this.boardManager.cells.forEach(cell => {
      this.guiHelper.addModelControlsByPreset(
        'cell',
        cell,
        cellFolder
      );
    })

    const heroFolder = this.guiHelper.addFolder('Heroes')
    this.boardManager.heroes.forEach(hero => {
      this.guiHelper.addModelControlsByPreset(
        'cell',
        hero.model,
        heroFolder,
      )
    })
  }

  private async initScene() {
    this.scene = new THREE.Scene();

    this.renderer = new THREE.WebGLRenderer({ canvas: this.$canvas.nativeElement, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private initCamera() {
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );

    this.camera.position.set(0, 30, 20);
    this.camera.lookAt(0, 0, -2);
  }

  private initRaycaster() {
    this.interactionManager = new InteractionManager(this.$canvas.nativeElement, this.camera);

    const cellRegisters: Pickable = {
      onPick: hit => {
        if (!hit.object.userData || !('id' in hit.object.userData)) {
          return
        }

        this.handleCellClick(hit.object.userData['id'])
      }
    }

    this.boardManager.cells.forEach(cell => {
      this.interactionManager.register(cell, cellRegisters);
    })
  }

  private handleCellClick(id: number) {
    this.boardManager.moveHeroToCell(
      this.boardManager.heroes[0],
      id,
    );
  }

  @HostListener('window:resize')
  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
