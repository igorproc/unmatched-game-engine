import {
  Object3D,
  Group,
  BoxGeometry,
  InstancedMesh,
  Vector3,
  Quaternion,
  Matrix4,
  MeshBasicMaterial,
  Material,
  DynamicDrawUsage,
} from 'three';
// Types
import { IGetMapCellData } from '@core/shared/types';

export type CellLike = Object3D & { userData?: any };

export type Edge = { a: number; b: number };

interface IConnectionEntityConfig {
  cellById: Map<number, CellLike>;
  cellsData: IGetMapCellData[];
  y?: number;
  color?: number;

  /**
   * Толщина "линий" (в мировых единицах), потому что рендерим не Line, а инстанс-бары.
   * По умолчанию берём старые значения hitThicknessY/Z для совместимости.
   */
  thicknessY?: number;
  thicknessZ?: number;

  highlightColor?: number;
  highlightY?: number;
  highlightThicknessY?: number;
  highlightThicknessZ?: number;

  // Deprecated
  hitThicknessY?: number;
  hitThicknessZ?: number;
}

export class ConnectionsEntity extends Group {
  /**
   * Соединения больше не кликабельны — pickables пустой.
   * Оставлено для обратной совместимости.
   */
  public readonly pickables: Object3D[] = [];

  private readonly cellById: Map<number, CellLike>;
  private readonly edges: Edge[] = [];
  private readonly edgeIndexByKey = new Map<string, number>();

  private readonly barGeom!: BoxGeometry;
  private readonly bars!: InstancedMesh;

  private readonly highlightBars!: InstancedMesh;

  private baseY: number;
  private baseThicknessY: number;
  private baseThicknessZ: number;

  private highlightY: number;
  private highlightThicknessY: number;
  private highlightThicknessZ: number;

  private highlightedEdge: Edge | null = null;
  private highlightedPath: number[] | null = null;

  private _a = new Vector3();
  private _b = new Vector3();
  private _mid = new Vector3();
  private _dir = new Vector3();
  private _quat = new Quaternion();
  private _scale = new Vector3();
  private _mat = new Matrix4();
  private _xAxis = new Vector3(1, 0, 0);

  constructor(config: IConnectionEntityConfig) {
    super();
    this.name = 'ConnectionsEntity';

    const {
      cellById,
      cellsData,
      y = 0.05,
      color = 0x000000,

      hitThicknessY = 0.2,
      hitThicknessZ = 0.2,
      thicknessY = hitThicknessY,
      thicknessZ = hitThicknessZ,

      highlightColor = 0x00ff88,
      highlightY,
      highlightThicknessY = thicknessY * 1.25,
      highlightThicknessZ = thicknessZ * 1.25,
    } = config;

    this.cellById = cellById;

    this.baseY = y;
    this.baseThicknessY = thicknessY;
    this.baseThicknessZ = thicknessZ;

    this.highlightY = highlightY ?? y + 0.01;
    this.highlightThicknessY = highlightThicknessY;
    this.highlightThicknessZ = highlightThicknessZ;

    const seen = new Set<string>();
    for (const c of cellsData) {
      for (const n of c.neighbors) {
        const lo = Math.min(c.id, n);
        const hi = Math.max(c.id, n);
        const key = this.getEdgeKey(lo, hi);

        if (seen.has(key)) {
          continue;
        }

        seen.add(key);

        if (!this.cellById.has(lo) || !this.cellById.has(hi)) {
          continue;
        }

        const idx = this.edges.length;
        this.edges.push({ a: lo, b: hi });
        this.edgeIndexByKey.set(key, idx);
      }
    }

    this.barGeom = new BoxGeometry(1, 1, 1);

    const baseMat = new MeshBasicMaterial({ color });
    this.bars = new InstancedMesh(this.barGeom, baseMat, this.edges.length);
    this.bars.instanceMatrix.setUsage(DynamicDrawUsage);
    this.bars.userData = { type: 'CONNECTIONS' };
    this.add(this.bars);

    const hiMat = new MeshBasicMaterial({ color: highlightColor });
    this.highlightBars = new InstancedMesh(this.barGeom, hiMat, this.edges.length);
    this.highlightBars.instanceMatrix.setUsage(DynamicDrawUsage);
    this.highlightBars.userData = { type: 'CONNECTIONS_HIGHLIGHT' };
    this.highlightBars.count = 0;
    this.add(this.highlightBars);

    this.update(y, thicknessY, thicknessZ);
  }

  public update(
    y = this.baseY,
    thicknessY = this.baseThicknessY,
    thicknessZ = this.baseThicknessZ,
  ) {
    this.baseY = y;
    this.baseThicknessY = thicknessY;
    this.baseThicknessZ = thicknessZ;

    for (let i = 0; i < this.edges.length; i++) {
      this.setBarMatrixAt(
        this.bars,
        i,
        this.edges[i],
        this.baseY,
        this.baseThicknessY,
        this.baseThicknessZ,
      );
    }

    this.bars.instanceMatrix.needsUpdate = true;

    // Keep highlight in sync if it is active
    this.rebuildHighlight();
  }

  public clearHighlight() {
    this.highlightedEdge = null;
    this.highlightedPath = null;
    this.highlightBars.count = 0;
    this.highlightBars.instanceMatrix.needsUpdate = true;
  }

  public highlightEdge(a: number, b: number, y = this.highlightY) {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);

    this.highlightedPath = null;
    this.highlightedEdge = { a: lo, b: hi };
    this.highlightY = y;

    this.rebuildHighlight();
  }

  public highlightPath(cellPath: number[], y = this.highlightY) {
    if (!cellPath || cellPath.length < 2) {
      this.clearHighlight();
      return;
    }

    this.highlightedEdge = null;
    this.highlightedPath = cellPath.slice();
    this.highlightY = y;

    this.rebuildHighlight();
  }

  public dispose() {
    this.barGeom.dispose();

    (this.bars.material as Material).dispose();
    (this.highlightBars.material as Material).dispose();
  }

  private rebuildHighlight() {
    if (this.highlightedEdge) {
      const lo = Math.min(this.highlightedEdge.a, this.highlightedEdge.b);
      const hi = Math.max(this.highlightedEdge.a, this.highlightedEdge.b);
      const key = this.getEdgeKey(lo, hi);
      const idx = this.edgeIndexByKey.get(key);

      if (idx === undefined) {
        this.highlightBars.count = 0;
        this.highlightBars.instanceMatrix.needsUpdate = true;
        return;
      }

      this.setBarMatrixAt(
        this.highlightBars,
        0,
        this.edges[idx],
        this.highlightY,
        this.highlightThicknessY,
        this.highlightThicknessZ,
      );

      this.highlightBars.count = 1;
      this.highlightBars.instanceMatrix.needsUpdate = true;
      return;
    }

    if (this.highlightedPath && this.highlightedPath.length >= 2) {
      let segCount = 0;

      for (let i = 0; i < this.highlightedPath.length - 1; i++) {
        const a = this.highlightedPath[i];
        const b = this.highlightedPath[i + 1];

        const ca = this.cellById.get(a);
        const cb = this.cellById.get(b);
        if (!ca || !cb) {
          continue;
        }

        const edge: Edge = { a, b };

        this.setBarMatrixAt(
          this.highlightBars,
          segCount,
          edge,
          this.highlightY,
          this.highlightThicknessY,
          this.highlightThicknessZ,
        );

        segCount++;
      }

      this.highlightBars.count = segCount;
      this.highlightBars.instanceMatrix.needsUpdate = true;
      return;
    }

    this.highlightBars.count = 0;
    this.highlightBars.instanceMatrix.needsUpdate = true;
  }

  private setBarMatrixAt(
    mesh: InstancedMesh,
    index: number,
    edge: Edge,
    y: number,
    thicknessY: number,
    thicknessZ: number,
  ) {
    const ca = this.cellById.get(edge.a);
    const cb = this.cellById.get(edge.b);

    if (!ca || !cb) {
      this._mat.identity();
      mesh.setMatrixAt(index, this._mat);
      return;
    }

    this._a.copy(ca.position);
    this._a.y = y;
    this._b.copy(cb.position);
    this._b.y = y;

    this._dir.subVectors(this._b, this._a);
    const dist = this._dir.length();

    if (dist > 1e-6) {
      this._dir.multiplyScalar(1 / dist);
    } else {
      this._dir.set(1, 0, 0);
    }

    this._mid.addVectors(this._a, this._b).multiplyScalar(0.5);
    this._quat.setFromUnitVectors(this._xAxis, this._dir);

    this._scale.set(dist, thicknessY, thicknessZ);

    this._mat.compose(this._mid, this._quat, this._scale);
    mesh.setMatrixAt(index, this._mat);
  }

  private getEdgeKey(lo: number, hi: number) {
    return `${lo}:${hi}`;
  }
}
