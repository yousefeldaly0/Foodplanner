import { Component, input, output } from '@angular/core';
import { Recipe } from '../../models/recipe.model';
import { CookTimePipe } from '../../pipes/cook-time.pipe';
import { IfInSeasonDirective } from '../../directives/if-in-season.directive';

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [CookTimePipe, IfInSeasonDirective],
  template: `
    <div
      class="card"
      draggable="true"
      (dragstart)="onDragStart($event)"
    >
      <!-- property binding on src/alt, event binding on click -->
      <img [src]="recipe().thumbnail" [alt]="recipe().title" />
      <h3>{{ recipe().title }}</h3>
      <span *appIfInSeason="recipe().inSeason" class="season-badge">In season</span>
      <p>{{ recipe().cookTimeMinutes | cookTime }}</p>
      <button (click)="save.emit(recipe())" [disabled]="isSaved()">
        {{ isSaved() ? 'Saved' : 'Save recipe' }}
      </button>
    </div>
  `,
})
export class RecipeCardComponent {
  // input() / output() signal-based component communication (Angular 17+)
  recipe = input.required<Recipe>();
  isSaved = input(false);
  save = output<Recipe>();

  onDragStart(event: DragEvent): void {
    event.dataTransfer?.setData('application/json', JSON.stringify(this.recipe()));
  }
}
