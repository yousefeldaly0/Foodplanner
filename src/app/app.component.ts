import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav>
      <a routerLink="/search">Search</a>
      <a routerLink="/planner">Planner</a>
      <a routerLink="/shopping-list">Shopping list</a>
      <a routerLink="/add-recipe">Add recipe</a>
    </nav>
    <main>
      <router-outlet />
    </main>
  `,
})
export class AppComponent {}
