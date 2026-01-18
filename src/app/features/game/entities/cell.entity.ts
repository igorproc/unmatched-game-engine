// Node Deps
import * as THREE from 'three'
// Types
import type { IMeshUserData } from '@feature/game/types/map'
import type { IGetMapCellData } from '@core/services/shared/types'

export class CellEntity extends THREE.Mesh {
  constructor(payload: IGetMapCellData) {
    super();
    const { id, position } = payload;

    this.position.set(position.x, position?.y || 0, position.z);
    this.userData = { type: 'CELL', id: id } satisfies IMeshUserData;

    this.generateCellMesh(payload);
  }

  private createMultiColorCellMesh(cellData: Pick<IGetMapCellData, 'colors'>) {
    const { colors } = cellData;

    this.material = colors
      .map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.3 }));
  }

  private generateCellMesh(cellData: Pick<IGetMapCellData, 'colors'>) {
    this.geometry = new THREE.CylinderGeometry(0.85, 0.85, 0.2, 32);

    if (cellData.colors.length === 1) {
      this.material = new THREE.MeshStandardMaterial({ color: cellData.colors[0], roughness: 0.3 });
      return;
    }
    this.createMultiColorCellMesh(cellData);
  }
}
