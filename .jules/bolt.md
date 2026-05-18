## 2024-05-18 - [Three.js High Frequency Event Handlers]
**Learning:** Three.js raycasting requires an array of targets, but Map keys iterate as iterators. Using `Array.from()` inside a high-frequency event listener (like `pointerdown` on canvas) causes unnecessary memory allocations and garbage collection overhead.
**Action:** Always maintain a separate cached array of `Object3D` alongside Maps when the array is needed for `raycaster.intersectObjects` or animation loops, to avoid per-event memory allocations.
