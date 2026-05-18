import { Raycaster, Vector2, Intersection, Camera, Object3D } from 'three';

export interface Pickable {
  onPick(hit: Intersection, e: PointerEvent): void;
}

export class InteractionManager {
  private readonly raycaster = new Raycaster();
  private readonly mouse = new Vector2();
  private pickables = new Map<Object3D, Pickable>();
  // ⚡ Bolt: Cache array of target objects to prevent per-click allocation via Array.from(this.pickables.keys())
  private pickableObjects: Object3D[] | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
  ) {
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
  }

  register(object: Object3D, handler: Pickable) {
    this.pickables.set(object, handler);
    // Invalidate the cache whenever the pickables map changes
    this.pickableObjects = null;
  }

  private onPointerDown(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    // ⚡ Bolt: Lazily recreate array only when the map changes to prevent per-click allocation
    if (this.pickableObjects === null) {
      this.pickableObjects = Array.from(this.pickables.keys());
    }

    // ⚡ Bolt: Use cached array instead of creating a new one on every event
    const intersects = this.raycaster.intersectObjects(this.pickableObjects, false);

    if (intersects.length > 0) {
      const hit = intersects[0];
      const handler = this.pickables.get(hit.object);
      if (handler) {
        handler.onPick(hit, e);
      }
    }
  }
}
