import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Game } from './index';

describe('Index', () => {
  let component: Game;
  let fixture: ComponentFixture<Game>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Game]
    })
    .overrideComponent(Game, {
      remove: { imports: [] },
      add: { imports: [] }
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
