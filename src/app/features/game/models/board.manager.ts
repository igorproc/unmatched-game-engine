// Node Deps
import * as THREE from 'three';
// Entities
import { CellEntity } from '@feature/game/entities/cell.entity';
import { ConnectionsEntity } from '@feature/game/entities/connection.entity';
import { BaseHero } from '@feature/game/entities/heroes/base/base-hero';
import { HeroFactory } from '@feature/game/entities/heroes/factory';
// Utils
import { BFSAlgoSearchPath } from '@shared/utils/bfs';
// Types
import type { IGetMapData, TGetMapHero } from '@core/shared/types';
import { EHeroKeys } from '@feature/game/shared/types';

interface IMoveResult { ok: boolean, steps: number, path: number[] }

export class BoardManager {
  private bfsPathAlgo!: BFSAlgoSearchPath;

  public cells: CellEntity[] = [];
  public heroes: BaseHero[] = [];
  public decorations: THREE.Mesh[] = [];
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
    const geometry = new THREE.PlaneGeometry(this.mapData.meta.map.width, this.mapData.meta.map.height);
    const material = new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide });

    const background = new THREE.Mesh(geometry, material);
    background.rotation.x = -Math.PI / 2;
    background.position.y = 0.02;

    this.container.add(background);
  }

  // Cells

  private drawCells() {
    this.mapData.cells.forEach(cellData => {
      const cellMesh = new CellEntity({
        ...cellData,
        colors: this.mapData.zones.filter(zone => cellData.zones.includes(zone.id)).map(zone => zone.color),
      });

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
  public async initHeroes() {
    const cb = async (payload: TGetMapHero) => {
      const heroModel = await HeroFactory.createHero(payload, payload.key as EHeroKeys);

      this.heroes.push(heroModel);
    }

    await Promise.all(
      this.mapData.heroes.map(heroProperties => cb(heroProperties)),
    );
    this.updateForbiddenCells();
  }

  private updateForbiddenCells() {
    const heroAttachCellIds = this.heroes.map(hero => hero.getHeroPositionCell());
    const correctIds = heroAttachCellIds.filter(id => this.cellById.get(id));

    this.bfsPathAlgo.setForbiddenIds(correctIds);
  }

  public moveHeroToCell(hero: BaseHero, goalId: number): IMoveResult {
    const startId = hero.getHeroPositionCell();
    if (startId === goalId) {
      return { ok: false, steps: 0, path: [] };
    }

    const [
      maxSteps,
      path,
    ] = [
      hero.getHeroPossibleMoveSteps(),
      this.bfsPathAlgo.getPath(startId, goalId),
    ]

    if (!path || !Math.max(0, path.length - 1)) {
      return { ok: false, steps: 0, path: [] };
    }

    if ((path.length - 1) > maxSteps) {
      return { ok: false, steps: path.length - 1, path };
    }

    hero.changeHeroPositionCell(goalId);
    this.updateForbiddenCells();

    return { ok: true, steps: path.length - 1, path };
  }

  public getPath(startId: number, goalId: number) {
    return this.bfsPathAlgo.getPath(startId, goalId);
  }

  public getCellById(id: number) {
    return this.cellById.get(id);
  }

  // Setup
  private buildBoard() {
    this.createBase();

    this.drawCells();
    this.drawCellConnections();
  }
}
