import * as THREE from 'three';
import type { BaseHero } from '@feature/game/entities/heroes/base/base-hero';
import type { BoardManager } from '@feature/game/models/board.manager';
import type { ModelEntity } from '@feature/game/entities/model.entity';
import type { IAxisPositions } from '@core/shared/types';
import { DEFAULT_HERO_MODEL_CELL_POSITION } from '@feature/game/shared/const';

interface MoveAnimationState {
  model: ModelEntity;
  path: number[];
  currentEdgeIndex: number;
  savedLocalScale: THREE.Vector3; // Оригинальный локальный scale модели
  savedWorldScale: THREE.Vector3; // Мировой scale для использования в сцене
  startTime: number;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
}

interface HeroMoveAnimationConfig {
  boardManager: BoardManager;
  scene: THREE.Scene;
  clock: THREE.Clock;
  heroOffsets: Map<BaseHero, IAxisPositions>;
  heroModels: Map<BaseHero, ModelEntity>;
  setModelPositionInCell: (model: ModelEntity, offset: IAxisPositions) => void;
  edgeDuration?: number; // в секундах, по умолчанию 0.8
}

export class HeroMoveAnimation {
  private activeAnimations = new Map<BaseHero, MoveAnimationState>();
  private config: HeroMoveAnimationConfig;

  constructor(config: HeroMoveAnimationConfig) {
    this.config = {
      edgeDuration: 0.8,
      ...config,
    };
  }

  public startMove(hero: BaseHero, path: number[]) {
    const model = this.getHeroModel(hero);
    if (!model || path.length < 2) {
      return;
    }

    // Останавливаем предыдущую анимацию, если есть
    this.stopAnimation(hero);

    // Получаем текущую клетку и обновляем матрицы для корректного получения мирового масштаба
    const currentCell = this.config.boardManager.getCellById(hero.getHeroPositionCell());
    if (currentCell) {
      this.config.boardManager.container.updateMatrixWorld(true);
    }

    // Сохраняем оригинальный локальный scale модели (до удаления из клетки)
    const savedLocalScale = new THREE.Vector3().copy(model.scale);
    
    // Сохраняем мировой scale для использования в сцене
    const savedWorldScale = model.getWorldScale(new THREE.Vector3());

    // Удаляем модель из текущей клетки
    if (currentCell && model.parent === currentCell) {
      currentCell.remove(model);
    }

    // Удаляем из любого другого родителя
    if (model.parent) {
      model.parent.remove(model);
    }

    // Добавляем в сцену и устанавливаем мировой масштаб как локальный
    // (так как сцена не имеет масштабирования, мировой = локальный)
    this.config.scene.add(model);
    model.scale.copy(savedWorldScale);

    // Начинаем анимацию первого ребра
    this.startEdgeAnimation(hero, model, path, 0, savedLocalScale, savedWorldScale);
  }

  public stopAnimation(hero: BaseHero) {
    const animation = this.activeAnimations.get(hero);
    if (!animation) {
      return;
    }

    // Возвращаем модель в клетку, если анимация прервана
    const currentCell = this.config.boardManager.getCellById(hero.getHeroPositionCell());
    if (currentCell && animation.model.parent === this.config.scene) {
      this.config.scene.remove(animation.model);
      
      // Добавляем в клетку
      currentCell.add(animation.model);
      
      // Восстанавливаем оригинальный локальный scale модели
      // (не мировой, так как клетка имеет свой масштаб)
      animation.model.scale.copy(animation.savedLocalScale);
      
      // Устанавливаем позицию в клетке
      const offset = this.config.heroOffsets.get(hero);
      if (offset) {
        this.config.setModelPositionInCell(animation.model, offset);
      }
    }

    this.activeAnimations.delete(hero);
  }

  public update(delta: number) {
    const elapsedTime = this.config.clock.getElapsedTime();
    const edgeDuration = this.config.edgeDuration!;

    // ⚡ Bolt Performance Optimization: Iterate over Map directly instead of using .entries()
    // to avoid allocating a new iterator object on every single frame in the render loop.
    for (const [hero, animation] of this.activeAnimations) {
      const elapsed = elapsedTime - animation.startTime;
      const progress = Math.min(elapsed / edgeDuration, 1);

      // Используем ease-in-out для плавности
      const easedProgress = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      // Интерполируем позицию
      animation.model.position.lerpVectors(animation.startPos, animation.endPos, easedProgress);

      // Сохраняем мировой scale во время анимации (как локальный, так как модель в сцене)
      animation.model.scale.copy(animation.savedWorldScale);

      if (progress >= 1) {
        // Ребро пройдено, переходим к следующему
        const nextEdgeIndex = animation.currentEdgeIndex + 1;
        this.startEdgeAnimation(
          hero,
          animation.model,
          animation.path,
          nextEdgeIndex,
          animation.savedLocalScale,
          animation.savedWorldScale,
        );
      }
    }
  }

  public clear() {
    // Останавливаем все анимации
    for (const hero of this.activeAnimations.keys()) {
      this.stopAnimation(hero);
    }
  }

  private startEdgeAnimation(
    hero: BaseHero,
    model: ModelEntity,
    path: number[],
    edgeIndex: number,
    savedLocalScale: THREE.Vector3,
    savedWorldScale: THREE.Vector3,
  ) {
    if (edgeIndex >= path.length - 1) {
      // Достигли конечной клетки
      this.finishMove(hero, model, path[path.length - 1], savedLocalScale);
      return;
    }

    const startCellId = path[edgeIndex];
    const endCellId = path[edgeIndex + 1];

    const startCell = this.config.boardManager.getCellById(startCellId);
    const endCell = this.config.boardManager.getCellById(endCellId);

    if (!startCell || !endCell) {
      this.finishMove(hero, model, startCellId, savedLocalScale);
      return;
    }

    // Обновляем матрицы для получения мировых координат
    this.config.boardManager.container.updateMatrixWorld(true);

    // Получаем мировые позиции клеток
    const startPos = new THREE.Vector3();
    const endPos = new THREE.Vector3();
    startCell.getWorldPosition(startPos);
    endCell.getWorldPosition(endPos);

    // Учитываем offset героя
    const offset = this.config.heroOffsets.get(hero);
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
    this.activeAnimations.set(hero, {
      model,
      path,
      currentEdgeIndex: edgeIndex,
      savedLocalScale,
      savedWorldScale,
      startTime: this.config.clock.getElapsedTime(),
      startPos: startPos.clone(),
      endPos: endPos.clone(),
    });

    // Обновляем позицию героя в логике
    hero.changeHeroPositionCell(startCellId);
  }

  private finishMove(hero: BaseHero, model: ModelEntity, finalCellId: number, savedLocalScale: THREE.Vector3) {
    const finalCell = this.config.boardManager.getCellById(finalCellId);
    const offset = this.config.heroOffsets.get(hero);

    if (finalCell && offset) {
      // Удаляем из сцены
      if (model.parent === this.config.scene) {
        this.config.scene.remove(model);
      }

      // Возвращаем в клетку
      finalCell.add(model);
      
      // Восстанавливаем оригинальный локальный scale модели
      // (не мировой, так как клетка имеет свой масштаб и он будет применен автоматически)
      model.scale.copy(savedLocalScale);
      
      // Устанавливаем позицию в клетке
      this.config.setModelPositionInCell(model, offset);
      
      // Обновляем позицию героя в логике
      hero.changeHeroPositionCell(finalCellId);
    }

    // Удаляем анимацию
    this.activeAnimations.delete(hero);
  }

  private getHeroModel(hero: BaseHero): ModelEntity | undefined {
    return this.config.heroModels.get(hero);
  }
}
