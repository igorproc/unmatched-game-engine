import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GameGround } from '@feature/game/components/ground/ground';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, GameGround],
  templateUrl: './app.html',
  standalone: true,
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('board');
}
