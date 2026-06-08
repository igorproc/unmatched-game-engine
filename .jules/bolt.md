## 2026-06-08 - Fast Caching in BFSAlgoSearchPath
**Learning:** Cache key generation should avoid expensive operations (like converting a Set to an Array and joining it via string operations) especially on high-frequency paths. Injecting global state into a per-item key is inefficient.
**Action:** When creating a caching mechanism, ensure cache key generation is fast (e.g., simple concatenation of IDs). Manage global state dependencies by clearing the cache when the underlying state updates, rather than trying to encode the global state in the cache key itself.
