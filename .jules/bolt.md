## 2026-05-27 - Angular Change Detection + Three.js

**Learning:** Initializing Three.js utilities with intensive DOM event listeners (like \`OrbitControls\` or \`InteractionManager\`) inside the default Angular Zone causes excessive and unnecessary change detection cycles. This occurs because tools bind to high-frequency events (\`pointermove\`, \`wheel\`, etc.) by default, triggering global check across all components, which causes severe performance bottlenecks for 3D web apps.
**Action:** Always wrap the instantiation of 3D logic and initializations of Three.js tools in \`this.ngZone.runOutsideAngular()\`. Only explicitly re-enter the zone via \`this.ngZone.run()\` for events that require UI updates (like business logic emitted events).
