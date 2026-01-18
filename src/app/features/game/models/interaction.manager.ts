import { Raycaster, Vector2 } from 'three'
import type { Object3D, Intersection, Camera } from 'three'

export interface Pickable {
  pickables: Object3D[],
  onPick(hit: Intersection, e: PointerEvent): void,
}

export class InteractionManager {
  private readonly raycaster = new Raycaster();
  private readonly mouse = new Vector2();
  private objects: Object3D[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
  ) {}

  register(p: Pickable) {
    this.objects.push(...p.pickables);
  }

  onPointerDown(e: PointerEvent) {

  }
}
