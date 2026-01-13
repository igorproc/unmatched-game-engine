// Node Deps
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
// Utils
import { mockApi } from '@shared/utils/mock'
// Static
import mapData from '@@/assets/json/map.json'
// Types
import type { IGetMapData } from '@core/services/shared/types';

@Injectable({ providedIn: 'root' })
export class GameApiService {
  constructor(
    private readonly http: HttpClient
  ) {}

  public getMapData() {
    return mockApi(mapData) as unknown as Promise<IGetMapData>
  }
}
