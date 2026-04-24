// Types
import type { IGetPlayersData } from '@core/shared/types';
import type { BoardManager } from '@feature/game/models/board.manager';
import type { BaseHero } from '@feature/game/entities/heroes/base/base-hero';

type DiceRoll = { d1: number; d2: number; sum: number };

type PlayerState = {
  id: string
  hero: BaseHero
  nickname: string
  orderRoll?: DiceRoll
};

type TurnListener = (player: PlayerState) => void;
type MoveErrorListener = (message: string) => void;

type MoveOutcome = {
  ok: boolean
  steps: number
  path: number[]
  hero: BaseHero
};

export class GameManager {
  private players: PlayerState[] = [];

  private turnIndex = 0;

  private awaitingMove = false;
  private stepsThisTurn = 0;

  private readonly stepAnimMs = 1000;
  private turnListeners: TurnListener[] = [];
  private errorListeners: MoveErrorListener[] = [];

  constructor(
    private readonly board: BoardManager,
    private readonly playersData: IGetPlayersData,
  ) {}

  public init() {
    this.players = this.playersData.players.map(player => {
      const hero = this.board.heroes.find(hero => hero.heroData.key === player.hero.key)!;

      return { id: player.id, nickname: player.nickname, hero: hero };
    });

    if (this.players.length < 2) {
      console.warn('[GameManager] Нужно минимум 2 игрока/героя для очередности.');
      return;
    }

    this.determineTurnOrder();
    this.turnIndex = 0;
    this.startTurn();
  }

  public onCellClick(cellId: number): MoveOutcome | null {
    if (!this.awaitingMove) {
      return null;
    }

    const player = this.players[this.turnIndex];
    const hero = player.hero;

    const startCellId = hero.getHeroPositionCell();
    const result = this.board.moveHeroToCell(hero, cellId);

    if (!result.ok || result.steps > this.stepsThisTurn) {
      if (startCellId === cellId) {
        this.notifyMoveError(`[Ход ${player.nickname}] Вы уже на клетке ${cellId}`);
      } else if (result.steps > this.stepsThisTurn) {
        this.notifyMoveError(`[Ход ${player.nickname}] Нельзя сходить: нужно ${result.steps}, доступно ${this.stepsThisTurn}`);
      } else {
        this.notifyMoveError(`[Ход ${player.nickname}] Нельзя сходить в клетку ${cellId}`);
      }

      return { ok: false, steps: result.steps, path: result.path, hero };
    }

    this.awaitingMove = false;

    const moveDuration = result.steps * this.stepAnimMs + 50;
    setTimeout(() => this.endTurn(), moveDuration);

    return { ok: true, steps: result.steps, path: result.path, hero };
  }

  // ----------------- turn flow -----------------

  private startTurn() {
    const player = this.players[this.turnIndex];

    const roll = this.roll2d6();
    this.stepsThisTurn = roll.sum;
    this.awaitingMove = true;
    this.notifyTurnChange(player);

    console.log(
      `[Ход ${player.nickname}] Бросок на ход: ${roll.d1} + ${roll.d2} = ${roll.sum}. Кликни клетку для перемещения (до ${roll.sum} шагов).`,
    );
  }

  private endTurn() {
    const prev = this.players[this.turnIndex];
    console.log(`[Ход ${prev.id}] Завершён.`);

    this.turnIndex = (this.turnIndex + 1) % this.players.length;
    this.startTurn();
  }

  public onTurnChange(listener: TurnListener) {
    this.turnListeners.push(listener);
  }

  public getActivePlayer() {
    return this.players[this.turnIndex] ?? null;
  }

  private notifyTurnChange(player: PlayerState) {
    for (const listener of this.turnListeners) {
      listener(player);
    }
  }

  public onMoveError(listener: MoveErrorListener) {
    this.errorListeners.push(listener);
  }

  private notifyMoveError(message: string) {
    for (const listener of this.errorListeners) {
      listener(message);
    }
    console.warn(message);
  }

  // ----------------- order -----------------

  private determineTurnOrder() {
    console.group('[GameManager] Определение очередности (2d6)');

    for (const p of this.players) {
      p.orderRoll = this.roll2d6();
      console.log(
        `Игрок ${p.nickname}: ${p.orderRoll.d1} + ${p.orderRoll.d2} = ${p.orderRoll.sum}`,
      );
    }

    const maxRounds = 50;
    for (let round = 1; round <= maxRounds; round++) {
      const groups = this.groupBySum(this.players);

      const tiedSums = Array.from(groups.entries())
        .filter(([, arr]) => arr.length > 1)
        .map(([sum]) => sum);

      if (tiedSums.length === 0) break;

      console.log(`Ничья по сумме(ам): ${tiedSums.join(', ')}. Переброс у участников ничьи.`);

      for (const sum of tiedSums) {
        const tiedPlayers = groups.get(sum)!;
        for (const p of tiedPlayers) {
          p.orderRoll = this.roll2d6();
          console.log(
            `Переброс игрока ${p.id}: ${p.orderRoll.d1} + ${p.orderRoll.d2} = ${p.orderRoll.sum}`,
          );
        }
      }
    }

    this.players.sort((a, b) => {
      const ar = a.orderRoll!;
      const br = b.orderRoll!;
      if (br.sum !== ar.sum) return br.sum - ar.sum;

      const aMax = Math.max(ar.d1, ar.d2);
      const bMax = Math.max(br.d1, br.d2);
      if (bMax !== aMax) return bMax - aMax;

      const aMin = Math.min(ar.d1, ar.d2);
      const bMin = Math.min(br.d1, br.d2);
      return bMin - aMin;
    });

    console.log(
      'Очередность:',
      this.players
        .map((p, i) => `${i + 1}) ${p.nickname} ${p.hero.heroData.key} (${p.orderRoll!.d1}+${p.orderRoll!.d2}=${p.orderRoll!.sum})`)
        .join(' | '),
    );

    console.groupEnd();
  }

  private groupBySum(players: PlayerState[]) {
    const map = new Map<number, PlayerState[]>();
    for (const p of players) {
      const sum = p.orderRoll?.sum ?? -1;
      const arr = map.get(sum) ?? [];
      arr.push(p);
      map.set(sum, arr);
    }
    return map;
  }

  // ----------------- dice -----------------

  private rollDice(sides = 6) {
    return 1 + Math.floor(Math.random() * sides);
  }

  private roll2d6(): DiceRoll {
    const d1 = this.rollDice(6);
    const d2 = this.rollDice(6);
    return { d1, d2, sum: d1 + d2 };
  }

}
