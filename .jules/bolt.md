## 2026-04-24 - Three.js O(N) Matrix Updates
**Learning:** Calling `Object3D.updateMatrixWorld(true)` on a complex static scene graph (like a game board with many cells) from inside a render or animation loop forces an O(N) recalculation of every child node. This is a severe bottleneck for animations.
**Action:** Always prefer `Object3D.updateWorldMatrix(true, false)` on the specific leaf nodes that are about to be accessed or moved. This changes the complexity from O(N) to O(depth) and prevents recalculating static, unrelated objects.
