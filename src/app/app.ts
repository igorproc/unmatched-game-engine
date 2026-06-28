import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Game } from '@feature/game/components/index';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Game],
  templateUrl: './app.html',
  standalone: true,
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('board');
}
