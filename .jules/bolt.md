
## 2024-06-20 - [Performance] Inefficient caching keys
**Learning:** Using `Array.from` on a `Set` to create a string-based cache key for every single pathfinding request in `BFSAlgoSearchPath` causes a performance bottleneck during hover/interaction events where pathing checks happen very frequently. Attempting to encode global mutable state into a granular per-item cache key is an anti-pattern when it requires expensive serialization.
**Action:** When caching with global state dependencies (like blocked map tiles), use simple IDs for cache keys and clear the cache globally when the underlying state updates (`setForbiddenIds`), rather than serializing the entire state on every cache hit check.
