import { signal, Component, OnInit, ViewChild } from '@angular/core';

import { GameGround } from '@feature/game/components/ground/ground';
import { Deck } from '@feature/game/components/deck/deck';

import { GameApiService } from '@core/services/game-api.service';
import { UserApiService } from '@core/services/user-api.service';

import { BoardManager } from '@feature/game/models/board.manager';
import { GameManager } from '@feature/game/models/game.manager';

import type { IAbilityCard } from '@feature/game/shared/types';
import type { IGetMapData, IGetPlayersData } from '@core/shared/types';

@Component({
  selector: 'game-index',
  standalone: true,
  imports: [GameGround, Deck],
  templateUrl: './index.html',
  styleUrl: './index.scss',
})
export class Game implements OnInit {
  @ViewChild(GameGround) private ground?: GameGround;

  public activePlayerName = signal('');
  public activePlayerDeck = signal<IAbilityCard[]>([]);

  public mapData = signal<IGetMapData | null>(null);
  private playersData = signal<IGetPlayersData | null>(null);

  private boardManager?: BoardManager;
  private gameManager?: GameManager;

  constructor(
    private readonly gameApi: GameApiService,
    private readonly userApi: UserApiService,
  ) {}

  async ngOnInit() {
    const [map, players] = await Promise.all([
      this.gameApi.getMapData(),
      this.userApi.getSessionPlayers(),
    ]);

    this.mapData.set(map);
    this.playersData.set(players);
  }

  public onBoardReady(boardManager: BoardManager) {
    if (!this.playersData()) {
      return;
    }

    this.boardManager = boardManager;

    this.gameManager = new GameManager(this.boardManager, this.playersData()!);
    this.gameManager.onTurnChange(player => {
      this.activePlayerName.set(player.nickname);
      this.activePlayerDeck.set(player.hero.getHandDeck());
    });
    this.gameManager.init();
  }

  public handleCellClick(cellId: number) {
    if (!this.gameManager || !this.ground) {
      return;
    }

    const result = this.gameManager.onCellClick(cellId);
    if (!result || !result.ok) {
      return;
    }

    this.ground.animateHeroMove(result.hero, result.path);
  }
}
