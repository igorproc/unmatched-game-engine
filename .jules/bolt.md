## 2026-06-19 - [Cache Key Generation Bottleneck in Pathfinding]
**Learning:** [Converting a large Set of forbiddenIDs to an Array and joining it into a string for EVERY node evaluation during a high-frequency BFS pathing check is a huge CPU & GC bottleneck.]
**Action:** [Instead of dynamically checking all `forbiddenIds` in `getCacheKey`, create simpler cache keys (`startId-goalId`) and immediately invalidate (`clear()`) the entire cache dictionary whenever the underlying global state (`forbiddenIds`) actually updates.]
