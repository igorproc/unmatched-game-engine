// Node Deps
import * as THREE from 'three';
// Models
import { GridManager } from '@feature/game/ground/models/grid.manager';
import { CellEntity } from '@feature/game/ground/models/cell.entity';
import { HeroModelEntity } from '@feature/game/ground/models/hero.entity';
// Types
import { IGetMapData, TGetMapHero } from '@core/services/shared/types';

export class BoardManager {
  private readonly gridManager: GridManager;

  public cells: CellEntity[] = [];
  public heroes: HeroModelEntity[] = [];

  public container = new THREE.Group();

  constructor(
    private mapData: IGetMapData,
  ) {
    this.gridManager = new GridManager();

    this.buildBoard();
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
      const { x, z } = this.gridManager.pixelToWorld(cellData.position);

      const cellMesh = new CellEntity({
        ...cellData,
        position: { x, z }
      });

      this.cells.push(cellMesh);
      this.container.add(cellMesh);
    })
  }

  private drawCellConnections() {
    const material = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })

    this.mapData.cells.forEach(cell => {
      cell
        .neighbors
        .forEach(neighborId => {
          const neighbor = this.mapData.cells.find(c => c.id === neighborId);
          if (!neighbor) {
            return;
          }

          const start = this.gridManager.pixelToWorld(cell.position);
          const end = this.gridManager.pixelToWorld(neighbor.position);

          const points = [
            new THREE.Vector3(start.x, -0.05, start.z),
            new THREE.Vector3(end.x, -0.05, end.z)
          ];
          const geometry = new THREE.BufferGeometry().setFromPoints(points);

          this.container.add(new THREE.Line(geometry, material));
        })
    })
  }

  // Heroes

  public async drawHeroModels() {
    const cb = async (payload: TGetMapHero) => {
      const heroModel = await HeroModelEntity.setup(payload);

      this.heroes.push(heroModel);
      this.container.add(heroModel);
    }

    await Promise.all(
      this.mapData.heroes.map(heroProperties => cb(heroProperties)),
    );
  }

  private buildBoard() {
    this.drawCells();
    this.drawCellConnections();
  }
}
