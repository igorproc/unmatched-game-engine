// Node Deps
import * as THREE from 'three'
// Types
import type { IMeshUserData } from '@feature/game/types/map'
import type { IGetMapCellData } from '@core/services/shared/types'

export class CellEntity extends THREE.Group {
  private readonly mainMesh: THREE.Mesh;
  private cellId: number;

  constructor(payload: IGetMapCellData) {
    super();
    const { id, position } = payload;

    this.cellId = id;
    this.position.set(position.x, position?.y || 0, position.z);
    this.userData = { type: 'CELL', id: id } satisfies IMeshUserData;

    this.mainMesh = this.generateCellMesh(payload)
    this.add(this.mainMesh)
  }

  private createMultiColorCellMesh(cellData: Pick<IGetMapCellData, 'colors'>, geometry: THREE.BufferGeometry) {
    const { colors } = cellData;
    const materials = colors
      .map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.3 }));

    return new THREE.Mesh(geometry, materials);
  }

  private generateCellMesh(cellData: Pick<IGetMapCellData, 'colors'>) {
    const geometry = new THREE.CylinderGeometry(1, 1, 0.2, 32)

    if (cellData.colors.length === 1) {
      const material = new THREE.MeshStandardMaterial({ color: cellData.colors[0], roughness: 0.3 })

      return new THREE.Mesh(geometry, material)
    }

    return this.createMultiColorCellMesh(cellData, geometry)
  }
}
