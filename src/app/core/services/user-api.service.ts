// Node Deps
import { Injectable } from '@angular/core';
// Utils
import { mockApi } from '@shared/utils/mock';
// Mock Data
import userData from '@@/assets/json/players.json';
// Types
import type { IGetPlayersData } from '@core/shared/types';

@Injectable({ providedIn: 'root' })
export class UserApiService {
  public getSessionPlayers() {
    return mockApi<IGetPlayersData>({ players: userData.players });
  }
}
