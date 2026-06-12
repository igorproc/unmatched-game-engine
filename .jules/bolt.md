## 2024-06-12 - Fast Cache Invalidation vs Expensive Cache Keys
**Learning:** Embedding complex, global state (like a serialized Set of `forbiddenIds` using `Array.from(...).join('_')`) directly into the cache key for a highly-frequent function like BFS pathfinding causes immense performance overhead, negating the benefit of the cache.
**Action:** Use simple, fast cache keys (`${startId}--${goalId}`) and explicitly invalidate the cache (`this.pathCaches.clear()`) exactly when the underlying state (`forbiddenIds`) changes, rather than calculating the state on every cache hit.
