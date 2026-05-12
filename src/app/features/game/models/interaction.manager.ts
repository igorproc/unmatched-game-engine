import { Raycaster, Vector2, Intersection, Camera, Object3D } from 'three';

export interface Pickable {
  onPick(hit: Intersection, e: PointerEvent): void;
}

export class InteractionManager {
  private readonly raycaster = new Raycaster();
  private readonly mouse = new Vector2();
  private pickables = new Map<Object3D, Pickable>();
  private targetArray: Object3D[] = [];
  private isTargetArrayDirty = true;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
  ) {
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
  }

  register(object: Object3D, handler: Pickable) {
    this.pickables.set(object, handler);
    this.isTargetArrayDirty = true;
  }

  private getTargets(): Object3D[] {
    if (this.isTargetArrayDirty) {
      this.targetArray = Array.from(this.pickables.keys());
      this.isTargetArrayDirty = false;
    }
    return this.targetArray;
  }

  private onPointerDown(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const targets = this.getTargets();
    const intersects = this.raycaster.intersectObjects(targets, false);

    if (intersects.length > 0) {
      const hit = intersects[0];
      const handler = this.pickables.get(hit.object);
      if (handler) {
        handler.onPick(hit, e);
      }
    }
  }
}
