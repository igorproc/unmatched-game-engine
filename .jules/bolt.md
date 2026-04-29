## 2026-04-29 - Angular Change Detection Degradation with Three.js
**Learning:** Instantiating objects with high-frequency DOM event listeners (like `OrbitControls` or interaction managers) inside an Angular component triggers global change detection for every event (e.g., `pointermove`), causing severe performance degradation.
**Action:** Always instantiate such objects inside `ngZone.runOutsideAngular()`. Explicitly re-enter the Angular zone via `ngZone.run()` ONLY when emitting business logic events that should affect the UI.
