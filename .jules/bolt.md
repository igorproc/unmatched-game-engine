## 2026-04-26 - [Angular Zone Optimization for Three.js]
**Learning:** Initializing Three.js instances like `OrbitControls` and `InteractionManager` inside the Angular zone causes their high-frequency DOM event listeners to trigger unnecessary global change detection runs on every event, severely degrading performance.
**Action:** Always instantiate high-frequency event listeners (Three.js stuff) outside the Angular zone using `ngZone.runOutsideAngular()`, and explicitly re-enter the zone via `ngZone.run()` only when emitting UI-affecting business logic events.
