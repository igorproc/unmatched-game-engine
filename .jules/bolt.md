## 2026-05-31 - [Optimize caching mechanisms for pathfinding]
**Learning:** [When implementing caching mechanisms that depend on global state, avoid embedding that global state into the cache key directly via expensive operations (e.g. converting a large Set to an Array and joining it). This can negate the performance benefits of caching.]
**Action:** [Manage global state changes by generating simple, fast cache keys and clearing the cache when the underlying global state updates, rather than calculating it for every key check.]
