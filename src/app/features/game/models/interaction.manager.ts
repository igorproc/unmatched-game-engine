import { Raycaster, Vector2, Intersection, Camera, Object3D } from 'three';

export interface Pickable {
  onPick(hit: Intersection, e: PointerEvent): void;
}

export class InteractionManager {
  private readonly raycaster = new Raycaster();
  private readonly mouse = new Vector2();
  private pickables = new Map<Object3D, Pickable>();
  private pickableTargets: Object3D[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
  ) {
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
  }

  register(object: Object3D, handler: Pickable) {
    if (!this.pickables.has(object)) {
      this.pickableTargets.push(object);
    }
    this.pickables.set(object, handler);
  }

  private onPointerDown(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const intersects = this.raycaster.intersectObjects(this.pickableTargets, false);

    if (intersects.length > 0) {
      const hit = intersects[0];
      const handler = this.pickables.get(hit.object);
      if (handler) {
        handler.onPick(hit, e);
      }
    }
  }
}
