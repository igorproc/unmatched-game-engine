import { Component, OnInit, ViewChild } from '@angular/core';
import { NgIf } from '@angular/common';
import { GameGround } from '@feature/game/components/ground/ground';
import { Deck } from '@feature/game/components/deck/deck';
import { BoardManager } from '@feature/game/models/board.manager';
import { GameManager } from '@feature/game/models/game.manager';
import { GameApiService } from '@core/services/game-api.service';
import { UserApiService } from '@core/services/user-api.service';
import type { IAbilityCard } from '@feature/game/shared/types';
import type { IGetMapData, IGetPlayersData } from '@core/shared/types';

@Component({
  selector: 'app-index',
  standalone: true,
  imports: [NgIf, GameGround, Deck],
  templateUrl: './index.html',
  styleUrl: './index.scss',
})
export class Index implements OnInit {
  @ViewChild(GameGround) private ground?: GameGround;

  public activePlayerName = '';
  public activePlayerDeck: IAbilityCard[] = [];

  public mapData?: IGetMapData;
  private playersData?: IGetPlayersData;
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

    this.mapData = map;
    this.playersData = players;
    // BoardManager будет создан в ground
  }

  public onBoardReady(boardManager: BoardManager) {
    if (!this.playersData) {
      return;
    }

    this.boardManager = boardManager;

    // Создаём GameManager после того, как BoardManager готов
    this.gameManager = new GameManager(this.boardManager, this.playersData);
    this.gameManager.onTurnChange(player => {
      this.activePlayerName = player.nickname;
      this.activePlayerDeck = player.hero.getHandDeck();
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
