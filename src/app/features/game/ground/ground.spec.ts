import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GameGround } from './ground';

describe('Ground', () => {
  let component: GameGround;
  let fixture: ComponentFixture<GameGround>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameGround]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GameGround);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
