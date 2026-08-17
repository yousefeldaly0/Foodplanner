import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MealPlanStore } from '../../store/meal-plan.store';
import { DragToDayDirective } from '../../directives/drag-to-day.directive';
import { ServingsPipe } from '../../pipes/servings.pipe';
import { DayOfWeek, Recipe } from '../../models/recipe.model';

const DAYS: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

@Component({
  selector: 'app-planner',
  standalone: true,
  imports: [DragToDayDirective, FormsModule, ServingsPipe],
  template: `
    <div class="planner-header">
      <p>Meals planned: {{ store.mealsPlannedCount() }}</p>
      @if (store.mealsPlannedCount() > 0) {
        <button class="clear-btn" (click)="store.clearWeek()">Clear week</button>
      }
    </div>

    <div class="planner-grid">
      @for (day of days; track day) {
        <div class="day-column">
          <p>{{ day }}</p>
          <div
            class="drop-zone"
            appDragToDay
            (recipeDropped)="onDrop(day, $event)"
          >
            @if (mealFor(day); as meal) {
              <span>{{ meal.recipe.title }}</span>

              <!-- servings stepper: adjusting this re-scales every ingredient
                   for this meal via the servings pipe, which also flows into
                   the shopping list's computed total -->
              <div class="stepper">
                <button type="button" (click)="adjustServings(day, meal.servings, -1)">-</button>
                <span>{{ meal.servings }} servings</span>
                <button type="button" (click)="adjustServings(day, meal.servings, 1)">+</button>
              </div>

              <ul class="ingredient-preview">
                @for (ing of meal.recipe.ingredients.slice(0, 3); track ing.name) {
                  <li>
                    {{ ing.amount | servings: meal.recipe.servings : meal.servings }} {{ ing.unit }} {{ ing.name }}
                  </li>
                }
              </ul>

              <button (click)="store.unplanMeal(day)">Remove</button>
            } @else {
              <span class="placeholder">Drop a recipe here</span>
            }
          </div>
        </div>
      }
    </div>

    <h3>Saved recipes</h3>
    <ul>
      @for (recipe of store.savedRecipes(); track recipe.id) {
        <li>
          <span>{{ recipe.title }}</span>
          <select [(ngModel)]="selectedDay">
            @for (day of days; track day) {
              <option [value]="day">{{ day }}</option>
            }
          </select>
          <button (click)="onDrop(selectedDay, recipe)">Add to day</button>
          <button class="delete-btn" (click)="store.deleteRecipe(recipe.id)">Delete</button>
        </li>
      }
    </ul>
  `,
})
export class PlannerComponent {
  store = inject(MealPlanStore);
  days = DAYS;
  selectedDay: DayOfWeek = 'mon';

  mealFor(day: DayOfWeek) {
    return this.store.plannedMeals().find((m) => m.day === day);
  }

  onDrop(day: DayOfWeek, recipe: Recipe): void {
    this.store.planMeal(day, recipe);
  }

  adjustServings(day: DayOfWeek, current: number, delta: number): void {
    this.store.updateMealServings(day, current + delta);
  }
}