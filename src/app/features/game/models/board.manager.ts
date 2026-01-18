// Node Deps
import * as THREE from 'three';
// Entities
import { CellEntity } from '@feature/game/entities/cell.entity';
import { ConnectionsEntity } from '@feature/game/entities/connection.entity';
import { HeroEntity } from '@feature/game/entities/hero.entity';
// Utils
import { BFSAlgoSearchPath } from '@shared/utils/bfs';
// Types
import { IGetMapData, TGetMapHero } from '@core/services/shared/types';

export class BoardManager {
  private bfsPathAlgo!: BFSAlgoSearchPath;

  public cells: CellEntity[] = [];
  public heroes: HeroEntity[] = [];
  public connections!: ConnectionsEntity;

  public container = new THREE.Group();
  private cellById = new Map<number, CellEntity>();

  constructor(
    private mapData: IGetMapData,
  ) {
    this.bfsPathAlgo = new BFSAlgoSearchPath(mapData.cells);

    this.buildBoard();
  }

  // Background
  private createBase() {
    const { width, height, thickness } = this.mapData.meta.map

    const geometry = new THREE.BoxGeometry(
      width + thickness,
      thickness,
      height + thickness,
    );
    const material = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      metalness: 0.8,
      roughness: 0.2,
    });

    const border = new THREE.Mesh(geometry, material);
    border.position.y = -thickness / 2;
    border.receiveShadow = true;

    this.container.add(border)
  }

  public drawBackground(texture: THREE.Texture) {
    const geometry = new THREE.PlaneGeometry(30, 17.5);
    const material = new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide });

    const background = new THREE.Mesh(geometry, material);
    background.rotation.x = -Math.PI / 2;
    background.position.y = -0.1;

    this.container.add(background);
  }

  private drawCells() {
    this.mapData.cells.forEach(cellData => {
      const cellMesh = new CellEntity(cellData);

      this.cells.push(cellMesh);
      this.cellById.set(cellData.id, cellMesh);
      this.container.add(cellMesh);
    })
  }

  private drawCellConnections() {
    this.connections = new ConnectionsEntity({
      cellById: this.cellById,
      cellsData: this.mapData.cells,
      y: -0.05,
      color: 0xffffff,
    })

    this.container.add(this.connections);
  }

  // Heroes
  private attachHeroModelToCell(entity: HeroEntity, payload: TGetMapHero) {
    if (
      !entity?.model ||
      !Object.getOwnPropertyNames(payload.attach).includes('cellId')
    ) {
      return;
    }
    const model = entity.model;

    const item = this
      .cells
      .find(cell => cell.userData['id'] === payload.attach.cellId);
    item!.add(model);

    entity.changeHeroPositionCell(model.userData['id']);
    model.position.set(0, 0.12, 0);
  }

  public async drawHeroModels() {
    const cb = async (payload: TGetMapHero) => {
      const heroModel = await HeroEntity.setup(payload);

      this.heroes.push(heroModel);
      // this.container.add(heroModel);
      this.attachHeroModelToCell(heroModel, payload);
    }

    await Promise.all(
      this.mapData.heroes.map(heroProperties => cb(heroProperties)),
    );
  }

  private temp1(hero: HeroEntity, path: number[]) {
    if (path.length === 0) {
      console.log('Путь завершен');
      return;
    }

    const nextCellId = path[0];
    const remainingPath = path.slice(1);

    const targetCell = this.cellById.get(nextCellId);
    if (targetCell && hero.model) {
      targetCell.add(hero.model);
      hero.model.position.set(0, 0.12, 0);
      hero.changeHeroPositionCell(nextCellId);
    }

    if (remainingPath.length > 0) {
      const timer = setTimeout(() => {
        clearTimeout(timer);
        this.temp1(hero, remainingPath);
      }, 1000);
    }
  }

  public moveHeroToCell(hero: HeroEntity, goalId: number) {
    const startId = hero.getHeroPositionCell();

    const [
      maxSteps,
      path,
    ] = [
      hero.getHeroPossibleMoveSteps(),
      this.bfsPathAlgo.getPath(startId, goalId),
    ]

    if (!path || (path.length - 1) > maxSteps) {
      return
    }

    this.temp1(hero, path);
    hero.changeHeroPositionCell(goalId);
  }

  // Setup
  private buildBoard() {
    this.createBase();

    this.drawCells();
    this.drawCellConnections();
  }
}
