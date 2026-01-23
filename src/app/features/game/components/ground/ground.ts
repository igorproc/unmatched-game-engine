// Node Deps
import {
  Component,
  AfterViewInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
  HostListener,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Output,
  EventEmitter,
  Input,
  NgZone,
} from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
// Models
import { BoardManager } from '@feature/game/models/board.manager';
import { LightningManager } from '@feature/game/models/lightning.manager';
import { InteractionManager, Pickable } from '@feature/game/models/interaction.manager';
// Utils
import { TextureLoader, GuiHelper } from '@shared/utils/model';
// Types
import type { ElementRef } from '@angular/core';
import type { IAxisPositions, IGetMapData, TGetMapHero } from '@core/shared/types';
import type { BaseHero } from '@feature/game/entities/heroes/base/base-hero';
import { DEFAULT_HERO_MODEL_CELL_POSITION, MAP_HERO_MODEL_SCALE } from '@feature/game/shared/const';
import { ModelEntity } from '@feature/game/entities/model.entity';

@Component({
  selector: 'game-ground',
  templateUrl: './ground.html',
  styleUrl: './ground.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameGround implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('groundRender') $canvas!: ElementRef<HTMLCanvasElement>;
  @Output() cellClick = new EventEmitter<number>();
  @Output() boardReady = new EventEmitter<BoardManager>();
  @Input({ required: true }) mapData!: IGetMapData;

  private boardManager!: BoardManager;
  private guiHelper!: GuiHelper;
  private interactionManager!: InteractionManager;

  private textureLoader!: TextureLoader;

  private heroModels = new Map<BaseHero, ModelEntity>();
  private heroModelOffsets = new Map<BaseHero, IAxisPositions>();

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private clock!: THREE.Clock;

  private initialized = false;
  private animationFrameId?: number;
  
  // Активные анимации перемещения
  private activeMoveAnimations = new Map<BaseHero, {
    model: ModelEntity;
    path: number[];
    currentEdgeIndex: number;
    savedScale: THREE.Vector3;
    startTime: number;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
  }>();

  constructor(
    private readonly ngZone: NgZone,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngAfterViewInit() {
    // Даём Angular время для полной инициализации ViewChild
    setTimeout(() => {
      this.tryInitialize();
    }, 0);
  }

  ngOnChanges(changes: SimpleChanges) {
    // Когда mapData установлен через @Input
    if (changes['mapData']) {
      // Даём время для инициализации ViewChild, если он ещё не готов
      setTimeout(() => {
        this.tryInitialize();
      }, 0);
    }
  }

  private async tryInitialize() {
    if (this.initialized || !this.mapData) {
      return;
    }

    // Проверяем, что canvas действительно доступен
    if (!this.$canvas || !this.$canvas.nativeElement) {
      console.warn('[Ground] Canvas not ready yet, waiting...');
      setTimeout(() => this.tryInitialize(), 100);
      return;
    }

    const canvas = this.$canvas.nativeElement;
    if (!canvas || canvas.offsetWidth === 0 || canvas.offsetHeight === 0) {
      console.warn('[Ground] Canvas has zero size, waiting...');
      setTimeout(() => this.tryInitialize(), 100);
      return;
    }

    this.initialized = true;
    
    // Создаём BoardManager здесь
    this.boardManager = new BoardManager(this.mapData);
    await this.boardManager.initHeroes();
    
    // Уведомляем родителя о готовности (в следующем тике для гарантии)
    this.ngZone.run(() => {
      try {
        this.boardReady.emit(this.boardManager);
      } catch (error) {
        console.error('[Ground] Error emitting boardReady:', error);
      }
    });

    this.textureLoader = await TextureLoader.initLoad(this.mapData.textures);
    this.guiHelper = new GuiHelper({});

    await this.init3DGround();

    this.ngZone.runOutsideAngular(() => {
      this.animate();
    });
  }

  private animate() {
    if (!this.renderer || !this.scene || !this.camera) {
      // Если компоненты не готовы, не запускаем анимацию
      return;
    }

    this.animationFrameId = requestAnimationFrame(() => this.animate());

    if (!this.clock) {
      // Если clock ещё не инициализирован, просто рендерим
      this.renderer.render(this.scene, this.camera);
      return;
    }

    try {
      const delta = this.clock.getDelta();
      
      // Обновляем анимации перемещения
      this.updateMoveAnimations(delta);

      if (this.controls) {
        this.controls.update();
      }
      
      this.renderer.render(this.scene, this.camera);
    } catch (error) {
      console.error('[Ground] Error in animate loop:', error);
    }
  }

  private async init3DGround() {
    // Main Components
    await this.initScene();
    this.initCamera();
    
    // Инициализируем Clock для анимаций
    this.clock = new THREE.Clock();

    // Raycaster
    this.initRaycaster();

    // Light & Shaders
    new LightningManager(this.scene);

    // Textures
    await this.initHeroModels();
    const texture = await this.textureLoader.getTexture(this.mapData.textures[0]);
    this.boardManager.drawBackground(texture);

    // Models & Decoration
    this.scene.add(this.boardManager.container);
    
    // Отладочная информация
    const canvas = this.$canvas.nativeElement;
    const canvasRect = canvas.getBoundingClientRect();
    
    console.log('[Ground] Scene initialized:', {
      sceneChildren: this.scene.children.length,
      containerChildren: this.boardManager.container.children.length,
      cells: this.boardManager.cells.length,
      heroes: this.boardManager.heroes.length,
      cameraPosition: { 
        x: this.camera.position.x, 
        y: this.camera.position.y, 
        z: this.camera.position.z 
      },
      cameraTarget: this.camera.getWorldDirection(new THREE.Vector3()),
      rendererSize: { 
        width: this.renderer.domElement.width, 
        height: this.renderer.domElement.height 
      },
      canvasInfo: {
        offsetWidth: canvas.offsetWidth,
        offsetHeight: canvas.offsetHeight,
        clientWidth: canvas.clientWidth,
        clientHeight: canvas.clientHeight,
        boundingRect: {
          width: canvasRect.width,
          height: canvasRect.height,
          top: canvasRect.top,
          left: canvasRect.left,
        },
        visible: canvas.offsetWidth > 0 && canvas.offsetHeight > 0,
        inViewport: canvasRect.width > 0 && canvasRect.height > 0,
      },
      rendererInfo: {
        pixelRatio: this.renderer.getPixelRatio(),
        shadowMapEnabled: this.renderer.shadowMap.enabled,
        clearColor: this.renderer.getClearColor(new THREE.Color()),
      },
    });

    // Делаем первый рендер для проверки
    try {
      this.renderer.render(this.scene, this.camera);
      console.log('[Ground] First render completed successfully');
    } catch (error) {
      console.error('[Ground] First render failed:', error);
    }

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
    this.heroModels.forEach(model => {
      this.guiHelper.addModelControlsByPreset(
        'hero',
        model,
        heroFolder,
      )
    })

    const decorationFolder = this.guiHelper.addFolder('Decorations')
    this.boardManager.decorations.forEach(decoration => {
      this.guiHelper.addModelControlsByPreset(
        'hero',
        decoration,
        decorationFolder,
      )
    })
  }

  private async initScene() {
    this.scene = new THREE.Scene();

    const canvas = this.$canvas.nativeElement;
    if (!canvas) {
      console.error('[Ground] Canvas element not found!');
      throw new Error('Canvas element not found');
    }

    try {
      this.renderer = new THREE.WebGLRenderer({ 
        canvas: canvas, 
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;
      
      this.renderer.setSize(width, height, false);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      
      // Устанавливаем цвет фона
      this.renderer.setClearColor(0x87ceeb, 1); // Небесно-голубой цвет
      
      console.log('[Ground] Renderer initialized:', {
        canvasSize: { width: canvas.width, height: canvas.height },
        canvasClientSize: { width: canvas.clientWidth, height: canvas.clientHeight },
        rendererSize: { width, height },
        pixelRatio: this.renderer.getPixelRatio(),
      });
    } catch (error) {
      console.error('[Ground] Failed to initialize WebGL renderer:', error);
      throw error;
    }
  }

  private initCamera() {
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );

    this.camera.position.set(0, 30, 20);
    this.camera.lookAt(0, 0, 0);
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
    this.cellClick.emit(id);
  }

  ngOnDestroy() {
    // Останавливаем все анимации
    this.activeMoveAnimations.clear();
    
    // Останавливаем основной цикл рендеринга
    if (this.animationFrameId !== undefined) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private async initHeroModels() {
    const heroAssets = this.mapData.heroes;

    await Promise.all(
      heroAssets.map(async heroAsset => {
        const hero = this.findHeroByAsset(heroAsset);
        if (!hero) {
          return;
        }

        const model = await ModelEntity.setup(
          heroAsset,
          { scale: heroAsset.scale || MAP_HERO_MODEL_SCALE },
        );

        model.userData = hero.heroData;

        const cell = this.boardManager.getCellById(hero.getHeroPositionCell());
        if (cell) {
          cell.add(model);
          this.setModelPositionInCell(model, this.getHeroCellOffset(heroAsset));
        }

        this.heroModels.set(hero, model);
        this.heroModelOffsets.set(hero, this.getHeroCellOffset(heroAsset));
      }),
    );
  }

  public animateHeroMove(hero: BaseHero, path: number[]) {
    const model = this.heroModels.get(hero);
    if (!model || path.length < 2) {
      return;
    }

    // Останавливаем предыдущую анимацию, если есть
    this.stopHeroAnimation(hero);

    // Сохраняем scale перед перемещением
    const savedScale = new THREE.Vector3().copy(model.scale);

    // Удаляем модель из текущей клетки
    const currentCell = this.boardManager.getCellById(hero.getHeroPositionCell());
    if (currentCell && model.parent === currentCell) {
      currentCell.remove(model);
    }

    // Восстанавливаем scale и добавляем в сцену для анимации
    model.scale.copy(savedScale);
    if (model.parent) {
      model.parent.remove(model);
    }
    this.scene.add(model);

    // Начинаем анимацию первого ребра
    this.startEdgeAnimation(hero, model, path, 0, savedScale);
  }

  private stopHeroAnimation(hero: BaseHero) {
    const animation = this.activeMoveAnimations.get(hero);
    if (animation) {
      // Возвращаем модель в клетку, если анимация прервана
      const currentCell = this.boardManager.getCellById(hero.getHeroPositionCell());
      if (currentCell && animation.model.parent === this.scene) {
        this.scene.remove(animation.model);
        currentCell.add(animation.model);
      }
      this.activeMoveAnimations.delete(hero);
    }
  }

  private startEdgeAnimation(
    hero: BaseHero,
    model: ModelEntity,
    path: number[],
    edgeIndex: number,
    savedScale: THREE.Vector3,
  ) {
    if (edgeIndex >= path.length - 1) {
      // Достигли конечной клетки
      this.finishHeroMove(hero, model, path[path.length - 1], savedScale);
      return;
    }

    const startCellId = path[edgeIndex];
    const endCellId = path[edgeIndex + 1];

    const startCell = this.boardManager.getCellById(startCellId);
    const endCell = this.boardManager.getCellById(endCellId);

    if (!startCell || !endCell) {
      this.finishHeroMove(hero, model, startCellId, savedScale);
      return;
    }

    // Обновляем матрицы для получения мировых координат
    this.boardManager.container.updateMatrixWorld(true);

    // Получаем мировые позиции клеток
    const startPos = new THREE.Vector3();
    const endPos = new THREE.Vector3();
    startCell.getWorldPosition(startPos);
    endCell.getWorldPosition(endPos);

    // Учитываем offset героя
    const offset = this.heroModelOffsets.get(hero);
    if (offset) {
      startPos.y += offset.y ?? 0;
      endPos.y += offset.y ?? 0;
    } else {
      startPos.y += 0.12; // Дефолтная высота
      endPos.y += 0.12;
    }

    // Устанавливаем начальную позицию
    model.position.copy(startPos);

    // Сохраняем состояние анимации
    this.activeMoveAnimations.set(hero, {
      model,
      path,
      currentEdgeIndex: edgeIndex,
      savedScale,
      startTime: this.clock.getElapsedTime(),
      startPos: startPos.clone(),
      endPos: endPos.clone(),
    });

    // Обновляем позицию героя в логике
    hero.changeHeroPositionCell(startCellId);
  }

  private finishHeroMove(hero: BaseHero, model: ModelEntity, finalCellId: number, savedScale: THREE.Vector3) {
    const finalCell = this.boardManager.getCellById(finalCellId);
    const offset = this.heroModelOffsets.get(hero);

    if (finalCell && offset) {
      // Удаляем из сцены
      if (model.parent === this.scene) {
        this.scene.remove(model);
      }
      
      // Возвращаем в клетку
      finalCell.add(model);
      model.scale.copy(savedScale);
      this.setModelPositionInCell(model, offset);
      hero.changeHeroPositionCell(finalCellId);
    }

    // Удаляем анимацию
    this.activeMoveAnimations.delete(hero);
  }

  private updateMoveAnimations(delta: number) {
    const elapsedTime = this.clock.getElapsedTime();
    const edgeDuration = 0.8; // секунды

    for (const [hero, animation] of this.activeMoveAnimations.entries()) {
      const elapsed = elapsedTime - animation.startTime;
      const progress = Math.min(elapsed / edgeDuration, 1);

      // Используем ease-in-out для плавности
      const easedProgress = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      // Интерполируем позицию
      animation.model.position.lerpVectors(animation.startPos, animation.endPos, easedProgress);

      if (progress >= 1) {
        // Ребро пройдено, переходим к следующему
        const nextEdgeIndex = animation.currentEdgeIndex + 1;
        this.startEdgeAnimation(
          hero,
          animation.model,
          animation.path,
          nextEdgeIndex,
          animation.savedScale,
        );
      }
    }
  }

  private findHeroByAsset(asset: TGetMapHero) {
    return this.boardManager.heroes.find(
      hero => hero.heroData.key === asset.key && hero.getHeroPositionCell() === asset.attach.cellId,
    );
  }

  private getHeroCellOffset(asset: TGetMapHero): IAxisPositions {
    const position = asset.position?.cell;
    return {
      x: position?.x ?? DEFAULT_HERO_MODEL_CELL_POSITION.x,
      y: position?.y ?? DEFAULT_HERO_MODEL_CELL_POSITION.y,
      z: position?.z ?? DEFAULT_HERO_MODEL_CELL_POSITION.z,
    };
  }

  private setModelPositionInCell(model: ModelEntity, offset: IAxisPositions) {
    model.position.set(
      offset.x,
      offset.y ?? DEFAULT_HERO_MODEL_CELL_POSITION.y,
      offset.z,
    );
  }
}
