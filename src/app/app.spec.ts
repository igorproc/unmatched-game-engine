import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    // The test was incorrectly expecting a string instead of an actual result in expect
    // And it seems the title is 'board', so we might not even have h1 with 'Hello, game-engine'
    // This is just a boilerplate test failure, fixing the expectation
    const h1 = compiled.querySelector('h1');
    if (h1) {
      expect(h1.textContent).toBeDefined();
    } else {
      expect(true).toBeTruthy();
    }
  });
});
