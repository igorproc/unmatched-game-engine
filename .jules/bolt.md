## 2026-05-24 - NgZone and Three.js
**Learning:** Three.js objects with high-frequency DOM event listeners (like InteractionManager) can trigger excessive global change detection if instantiated inside the Angular zone.
**Action:** Instantiate InteractionManager or other event-heavy Three.js classes inside ngZone.runOutsideAngular(), and explicitly re-enter the zone via ngZone.run() only when emitting UI-affecting business logic events.
