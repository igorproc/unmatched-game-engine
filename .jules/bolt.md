# Bolt's Journal

## 2026-05-10 - [Three.js Angular Change Detection Pattern]
**Learning:** Instantiating objects with high-frequency DOM event listeners (like `OrbitControls` or `InteractionManager` binding to pointer events) inside Angular triggers change detection on every event unless wrapped in `ngZone.runOutsideAngular()`.
**Action:** Always instantiate Three.js interaction handlers and controls outside the Angular zone. Only re-enter the zone via `ngZone.run()` when explicitly emitting business logic events that should update the UI. Also discovered caching `targets` array inside `InteractionManager` avoids unnecessary array allocations on high-frequency pointer down events.
