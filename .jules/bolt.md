## 2024-05-24 - Angular Zone Optimization for Three.js Interactions
**Learning:** Instantiating classes that attach DOM event listeners (like Three.js OrbitControls or custom InteractionManagers that use pointerdown/mousemove) inside the Angular Zone causes massive performance degradation, as every interaction triggers a global Angular Change Detection cycle.
**Action:** Always instantiate objects with high-frequency DOM event listeners inside `ngZone.runOutsideAngular()`, and explicitly re-enter the zone via `ngZone.run()` only when emitting UI-affecting business logic events.
