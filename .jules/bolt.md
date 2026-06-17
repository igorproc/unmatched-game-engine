## 2026-06-17 - Optimize BFS pathfinding cache
**Learning:** Caching mechanisms should manage global state changes by clearing the cache when the underlying state updates, rather than injecting the state into a per-item key (which causes expensive `Array.from` and `join` calls).
**Action:** When implementing caching mechanisms, ensure cache key generation is extremely fast (e.g., simple string concatenation of primitive IDs). Avoid expensive operations like converting large Sets/Maps to Arrays and joining them for every cache check.
