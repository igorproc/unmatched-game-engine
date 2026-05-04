import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Card } from './card';

describe('Card', () => {
  let component: Card;
  let fixture: ComponentFixture<Card>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Card]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Card);
    component = fixture.componentInstance;

    // Provide a dummy card input to prevent "Cannot read properties of undefined (reading 'title')"
    component.card = {
      title: 'Test Card',
      key: 'test',
      cost: { type: 'action', amount: 1 },
      distance: 1,
      target: 'enemy',
      area: { type: 'single', radius: 0 },
      effect: []
    } as any;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
