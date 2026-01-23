import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Index } from '@feature/game/components/index/index';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Index],
  templateUrl: './app.html',
  standalone: true,
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('board');
}
