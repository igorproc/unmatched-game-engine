
## 2026-06-26 - [BFS Path Caching Optimization]
**Learning:** Cache key generation overhead (like converting a Set to an Array and joining it) can completely negate the benefits of caching, especially in high-frequency pathfinding algorithms like BFS.
**Action:** When implementing caching mechanisms, ensure cache key generation is extremely fast (e.g., simple string concatenation of primitive IDs). Manage global state changes by clearing the cache when that underlying state updates, rather than injecting it into the per-item key. Always check for leftover bench files and fix tests correctly (don't delete them) before PRs.
