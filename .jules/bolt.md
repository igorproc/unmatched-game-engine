## 2026-06-01 - Expensive string operations in Cache Keys
**Learning:** Generating cache keys dynamically using expensive operations like converting Sets to Arrays and joining them (`Array.from(set).join('_')`) creates significant overhead, especially when called frequently during pathfinding or event loops.
**Action:** Keep cache keys as simple as possible (e.g., just concatenated primitive IDs). Manage cache invalidation externally by clearing the cache when the underlying state (like forbidden zones) updates, rather than constantly injecting that state into the key.
