## 2026-06-07 - Three.js Event Listeners in Angular
**Learning:** High-frequency Three.js DOM event listeners (like OrbitControls and custom pointerdown raycasters) can cause massive performance drops by unnecessarily triggering Angular Change Detection on every event.
**Action:** Always instantiate these listeners inside `ngZone.runOutsideAngular` and explicitly re-enter the zone via `ngZone.run` only when emitting UI-affecting events.
