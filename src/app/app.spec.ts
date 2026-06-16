import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Game } from '@feature/game/components/index';
import { Component } from '@angular/core';

@Component({
  selector: 'game-index',
  template: '',
  standalone: true
})
class MockGameIndex {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
    .overrideComponent(App, {
      remove: { imports: [Game] },
      add: { imports: [MockGameIndex] }
    })
    .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render main tag', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('main')).toBeTruthy();
  });
});
