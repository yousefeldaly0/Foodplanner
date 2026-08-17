import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MealPlanStore } from '../../store/meal-plan.store';
import { RecipeCardComponent } from './recipe-card.component';

@Component({
  selector: 'app-recipe-search',
  standalone: true,
  imports: [FormsModule, RecipeCardComponent],
  template: `
    <div class="search-bar">
      <!-- two-way data binding: ngModel writes to the store's search signal -->
      <input
        type="text"
        placeholder="Search recipes"
        [ngModel]="store.searchQuery()"
        (ngModelChange)="onQueryChange($event)"
      />
    </div>

    @if (store.loading()) {
      <div class="status-banner loading">
        <span class="spinner"></span>
        Searching…
      </div>
    }

    @if (store.error(); as error) {
      <div class="status-banner error">
        {{ error }}
      </div>
    }

    @if (!store.loading() && !store.error() && store.searchResults().length === 0 && store.searchQuery()) {
      <div class="status-banner empty">
        No recipes found for "{{ store.searchQuery() }}". Try a different search.
      </div>
    }

    <div class="results-grid">
      @for (recipe of store.searchResults(); track recipe.id) {
        <app-recipe-card
          [recipe]="recipe"
          [isSaved]="isSaved(recipe.id)"
          (save)="store.saveRecipe($event)"
        />
      }
    </div>
  `,
})
export class RecipeSearchComponent {
  store = inject(MealPlanStore);

  isSaved(id: string): boolean {
    return this.store.savedRecipes().some((r) => r.id === id);
  }

  onQueryChange(query: string): void {
    // Pushes into the store's rxMethod pipeline (debounce + switchMap live there).
    this.store.search(query);
  }
}