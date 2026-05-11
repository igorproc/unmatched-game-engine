## 2026-05-11 - [Three.js Angular Zone Performance]
**Learning:** Instantiating Three.js components with high-frequency event listeners (like OrbitControls) or running requestAnimationFrame inside the default Angular Zone causes massive performance degradation due to constant change detection triggers.
**Action:** Always instantiate high-frequency interactive Three.js logic inside `ngZone.runOutsideAngular()`, and explicitly re-enter the zone via `ngZone.run()` only when emitting UI-affecting business logic events.
