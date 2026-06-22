## 2024-05-18 - Prevent unnecessary Angular Change Detection cycles from Three.js events
**Learning:** Three.js events like pointerdown inside Angular components can cause unnecessary Change Detection cycles if not wrapped in `ngZone.runOutsideAngular()`.
**Action:** When initializing event listeners in Three.js objects (like InteractionManager) within Angular, do it inside `ngZone.runOutsideAngular()` and re-enter the zone via `ngZone.run()` only when emitting UI-affecting events.
