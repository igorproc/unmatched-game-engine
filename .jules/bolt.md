## 2024-05-24 - Initial Read
**Learning:** Initializing Three.js scene with Angular. `GameGround` runs `animate` loop outside of NgZone correctly.
**Action:** Investigate other potential bottlenecks like interaction events or frequent state updates.
## 2024-05-24 - Three.js Interactions and Angular Zone
**Learning:** Instantiating Three.js entities that bind to DOM events (like InteractionManager or OrbitControls) inside the Angular Zone causes frequent, unnecessary change detection cycles.
**Action:** Always wrap the instantiation of 3D scene managers and interaction systems in `ngZone.runOutsideAngular`, and explicitly re-enter the zone via `ngZone.run()` only when triggering UI-affecting events.
