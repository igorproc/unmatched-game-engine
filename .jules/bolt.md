
## 2024-05-18 - Caching Key Performance bottleneck
**Learning:** Generating cache keys by iterating over global state (like converting a Set to an Array and joining it) in a high-frequency function like a pathfinding algorithm is a severe performance anti-pattern. This overhead can easily exceed the cost of the operation being cached.
**Action:** Always generate simple, cheap cache keys (like primitive string concatenation). Manage global state dependencies by clearing the cache when the underlying state updates, rather than trying to inject the entire state into the cache key for every single lookup.
