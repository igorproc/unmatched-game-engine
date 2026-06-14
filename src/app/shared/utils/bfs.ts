interface IGraphData {
  id: number;
  neighbors: number[];
}

export class BFSAlgoSearchPath {
  private pathCaches: Map<string, number[]> = new Map();
  private readonly graph: Map<number, IGraphData> = new Map();
  private forbiddenIds: Set<number> = new Set();

  constructor(graphData: IGraphData[]) {
    graphData.map((data) => {
      this.graph.set(data.id, data);
    });
  }

  private findPath(startId: number, goalId: number) {
    if (!this.graph.has(startId) || !this.graph.has(goalId)) {
      return [];
    }

    if (this.forbiddenIds.has(goalId)) {
      return [];
    }

    if (startId === goalId) {
      return [startId];
    }

    const queue: number[] = [startId];
    const prev = new Map<number, number>();
    const visited = new Set<number>([startId]);

    for (let qi = 0; qi < queue.length; qi++) {
      const u = queue[qi];
      const cell = this.graph.get(u)!;

      for (const v of cell.neighbors) {
        if (!this.graph.has(v) || visited.has(v) || this.forbiddenIds.has(v)) {
          continue;
        }

        visited.add(v);
        prev.set(v, u);

        if (v === goalId) {
          const path: number[] = [goalId];
          let cur = goalId;
          while (cur !== startId) {
            cur = prev.get(cur)!;
            path.push(cur);
          }
          path.reverse();
          return path;
        }

        queue.push(v);
      }
    }
    return [];
  }

  private getCacheKey(startId: number, goalId: number) {
    return `${startId}--${goalId}`;
  }

  public getPath(startId: number, goalId: number) {
    const cacheKey = this.getCacheKey(startId, goalId);

    if (this.pathCaches.has(cacheKey)) {
      return this.pathCaches.get(cacheKey)!;
    }

    const path = this.findPath(startId, goalId);
    this.pathCaches.set(cacheKey, path);
    return path;
  }

  public setForbiddenIds(ids: number[]) {
    // Check if the IDs have actually changed to avoid unnecessary cache clearing
    const currentArray = Array.from(this.forbiddenIds);
    if (
      ids.length === currentArray.length &&
      ids.every((val, index) => val === currentArray[index])
    ) {
      return;
    }

    this.forbiddenIds = new Set(ids);
    this.pathCaches.clear(); // Clear cache when map obstacles change
  }
}
