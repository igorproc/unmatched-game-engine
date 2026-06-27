## 2026-06-27 - [Performance] Cache keys and memory allocation
**Learning:** Building cache keys by converting large Sets to Arrays inside high-frequency functions causes GC overhead and slows down pathfinding. Managing global state (clearing cache on state update) is much faster than injecting global state into per-item cache keys.
**Action:** When implementing caching mechanisms, ensure cache key generation is O(1) and free of allocations. Manage global state changes by clearing the cache when that underlying state updates, rather than baking it into the per-item key.
