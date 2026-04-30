## 2026-04-30 - Angular Change Detection and Three.js
**Learning:** Initializing Three.js instances with frequent DOM event listeners (like OrbitControls or InteractionManager) inside the Angular zone causes significant performance degradation due to unnecessary change detection cycles.
**Action:** Always instantiate these objects inside `ngZone.runOutsideAngular()` and explicitly re-enter the zone via `ngZone.run()` only when emitting UI-affecting business logic events.
