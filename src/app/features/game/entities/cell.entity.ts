// Node Deps
import * as THREE from 'three';
// Const
import { DEFAULT_MAP_CELL_SCALE } from '@feature/game/shared/const';
// Types
import type { IMeshUserData } from '@feature/game/types/map';
import type { IAxisPositions, IGetMapCellData } from '@core/shared/types';

interface ICellEntityConfig extends IGetMapCellData {
  scale?: Partial<IAxisPositions>;
  colors: string[];
}

export class CellEntity extends THREE.Mesh {
  constructor(payload: ICellEntityConfig) {
    super();
    const { id, position } = payload;

    this.position.set(position.x, position?.y || 0, position.z);
    this.setScale(payload);

    this.userData = { type: 'CELL', id: id } satisfies IMeshUserData;

    this.generateCellMesh(payload);
  }

  private setScale(payload: ICellEntityConfig) {
    this.scale.set(
      payload.scale?.x || DEFAULT_MAP_CELL_SCALE.x,
      payload.scale?.y || DEFAULT_MAP_CELL_SCALE.y,
      payload.scale?.y || DEFAULT_MAP_CELL_SCALE.z,
    );
  }

  private createMultiColorCellMesh(cellData: Pick<ICellEntityConfig, 'colors'>) {
    const { colors } = cellData;

    this.material = colors.map(
      (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.3 }),
    );
  }

  private generateCellMesh(cellData: Pick<ICellEntityConfig, 'colors'>) {
    this.geometry = new THREE.CylinderGeometry(0.85, 0.85, 0.2, 32);
    this.scale.set(3, 3, 3);

    if (cellData.colors.length === 1) {
      this.material = new THREE.MeshStandardMaterial({ color: cellData.colors[0], roughness: 0.3 });
      return;
    }
    this.createMultiColorCellMesh(cellData);
  }
}
