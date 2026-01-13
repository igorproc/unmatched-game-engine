// Node Deps
import * as THREE from 'three';
// Types
import { IGetMapCellData } from '@core/services/shared/types'

interface IGridManagerConfig {
  width: number
  height: number
  tileSize: number
}

export class GridManager {

  constructor(
    private readonly config: IGridManagerConfig = { width: 1000, height: 400, tileSize: 20 },
  ) {}

  private mapToWorldX(position: IGetMapCellData['position']) {
    const { width, tileSize } = this.config;
    const { x } = position;

    return (x + 0.5 - width / 2) * tileSize;
  }

  private mapToWorldZ(position: IGetMapCellData['position']) {
    const { height, tileSize } = this.config;
    const { z } = position;

    return (z + 0.5 - height / 2) * tileSize;
  }

  public pixelToWorld(position: IGetMapCellData['position']) {
    const [x, z] = [
      this.mapToWorldX(position),
      this.mapToWorldZ(position),
    ]

    return new THREE.Vector3(x, 0, z);
  }
}
