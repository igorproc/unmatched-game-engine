import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Game } from '@feature/game/components/index';

// Mock Game Component
import { Component } from '@angular/core';

@Component({
  selector: 'game-index',
  standalone: true,
  template: '<div>Game Mock</div>',
})
class MockGame {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .overrideComponent(App, {
        remove: { imports: [Game] },
        add: { imports: [MockGame] },
      })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  // App component tests mock the GameComponent to avoid WebGL context issues in jsdom.
});
