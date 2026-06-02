import { Raycaster, Vector2, Intersection, Camera, Object3D } from 'three';

export interface Pickable {
  onPick(hit: Intersection, e: PointerEvent): void;
}

export class InteractionManager {
  private readonly raycaster = new Raycaster();
  private readonly mouse = new Vector2();
  private pickables = new Map<Object3D, Pickable>();
  private pickableObjectsCache: Object3D[] = [];
  private isCacheDirty = true;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly camera: Camera,
  ) {
    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
  }

  register(object: Object3D, handler: Pickable) {
    this.pickables.set(object, handler);
    // ⚡ Bolt Performance Improvement: Mark cache as dirty when elements are added
    this.isCacheDirty = true;
  }

  private onPointerDown(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    // ⚡ Bolt Performance Improvement: Cache the result of Array.from(this.pickables.keys())
    // because doing an array allocation during pointer down limits rendering performance.
    // Re-allocate only when pickable objects change.
    if (this.isCacheDirty) {
      this.pickableObjectsCache = Array.from(this.pickables.keys());
      this.isCacheDirty = false;
    }

    const intersects = this.raycaster.intersectObjects(this.pickableObjectsCache, false);

    if (intersects.length > 0) {
      const hit = intersects[0];
      const handler = this.pickables.get(hit.object);
      if (handler) {
        handler.onPick(hit, e);
      }
    }
  }
}
