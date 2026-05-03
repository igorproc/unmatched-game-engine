
## 2026-05-03 - [Three.js & Angular Change Detection Overhead]
**Learning:** Using Three.js inside Angular triggers excessive change detection cycles because of high-frequency events emitted by Three.js utilities (like `OrbitControls` mousemove events and `InteractionManager` pointerdown raycasting loops) being captured by Zone.js.
**Action:** Always instantiate and configure Three.js event listeners and interaction managers inside `ngZone.runOutsideAngular()`. Explicitly re-enter the Angular Zone using `ngZone.run()` ONLY when emitting business logic events that affect the Angular UI state.
