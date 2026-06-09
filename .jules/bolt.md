## 2026-06-09 - Fast Cache Key Generation for BFS
**Learning:** Generating string cache keys in `BFSAlgoSearchPath` by joining a `Set` of `forbiddenIds` inside the key generation method (`Array.from(this.forbiddenIds).join('_')`) is extremely expensive and causes a massive bottleneck.
**Action:** Instead, just clear the cache whenever `forbiddenIds` change and simply use the `startId` and `goalId` for the cache key.
