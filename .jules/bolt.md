## 2026-06-04 - [Three.js Angular Zone]
**Learning:** Instantiating Three.js helpers like OrbitControls binds high-frequency events inside Angular zone by default, causing massive change detection.
**Action:** Always instantiate InteractionManager and OrbitControls inside ngZone.runOutsideAngular(), and re-enter ngZone.run() for specific UI events.
