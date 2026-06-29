import { Raycaster, Vector2, Intersection, Camera, Object3D } from 'three';

export interface Pickable {
  onPick(hit: Intersection, e: PointerEvent): void;
}

export class InteractionManager {
  private readonly raycaster = new Raycaster();
  private readonly mouse = new Vector2();
  private pickables = new Map<Object3D, Pickable>();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
  ) {
    // Event listener attached outside to prevent Angular change detection
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
  }

  register(object: Object3D, handler: Pickable) {
    this.pickables.set(object, handler);
  }

  private onPointerDown(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const targets = Array.from(this.pickables.keys());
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
