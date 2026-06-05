## 2026-06-05 - [Optimized BFS Caching]
**Learning:** [When implementing caching mechanisms, ensure cache key generation is extremely fast. Avoid expensive operations like converting large Sets to Arrays and joining them for every cache check. Manage global state changes by clearing the cache when that underlying state updates, rather than injecting it into the per-item key.]
**Action:** [Apply cache invalidation based on global state updates instead of injecting it into keys]
