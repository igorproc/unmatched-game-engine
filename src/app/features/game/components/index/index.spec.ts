import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { Game } from './index';
import { GameApiService } from '@core/services/game-api.service';
import { UserApiService } from '@core/services/user-api.service';
import { GameGround } from '@feature/game/components/ground/ground';

@Component({
  selector: 'game-ground',
  template: '',
  standalone: true
})
class MockGameGround {}

describe('Game Index', () => {
  let component: Game;
  let fixture: ComponentFixture<Game>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Game],
      providers: [
        { provide: GameApiService, useValue: { getMapData: () => Promise.resolve(null) } },
        { provide: UserApiService, useValue: { getSessionPlayers: () => Promise.resolve(null) } }
      ]
    })
    .overrideComponent(Game, {
      remove: { imports: [GameGround] },
      add: { imports: [MockGameGround] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(Game);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
