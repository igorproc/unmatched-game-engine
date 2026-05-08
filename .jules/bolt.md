## 2026-05-08 - [Three.js Controls Angular Zone Bottleneck]
**Learning:** Instantiating Three.js high-frequency event listeners (like OrbitControls and InteractionManager) inside the Angular zone causes massive performance degradation because events like `mousemove` trigger global Change Detection every frame.
**Action:** Always wrap the instantiation of 3D objects containing DOM event listeners in `ngZone.runOutsideAngular()`, and only re-enter the zone via `ngZone.run()` when emitting specific business logic events (like click selections) that need to update Angular component states.
