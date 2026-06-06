## 2026-06-06 - [BFS Path Caching Efficiency]
**Learning:** Injecting large arrays or sets into cache keys (like `Array.from(this.forbiddenIds).join('_')`) on high-frequency method calls causes significant overhead from allocations and conversions. This can negate the performance benefits of caching entirely.
**Action:** When implementing a caching mechanism, simplify the cache key to primitive values (`${startId}-${goalId}`) and clear the cache when the shared state (like `forbiddenIds`) changes, rather than baking the shared state directly into every cache key.
