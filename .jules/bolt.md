## 2024-05-19 - Three.js Event Listeners vs Angular Change Detection
**Learning:** Instantiating Three.js high-frequency event listeners (like `OrbitControls` and `InteractionManager`) inside the Angular Zone leads to massive performance degradation because pointer moves and clicks trigger global Angular Change Detection.
**Action:** Always wrap initialization of 3D scenes containing such components inside `ngZone.runOutsideAngular()`, and explicitly re-enter the zone via `ngZone.run()` only when emitting UI-affecting business logic events.
