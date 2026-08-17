import { computed, effect, inject } from '@angular/core';
import { signalStore, withState, withMethods, withComputed, withHooks, patchState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap, debounceTime, distinctUntilChanged, catchError, of } from 'rxjs';
import { DayOfWeek, PlannedMeal, Recipe, ShoppingListItem } from '../models/recipe.model';
import { RecipeApiService } from '../services/recipe-api.service';

const STORAGE_KEY = 'basecamp-lite-state';

interface MealPlanState {
  savedRecipes: Recipe[];
  plannedMeals: PlannedMeal[];
  searchQuery: string;
  searchResults: Recipe[];
  loading: boolean;
  error: string | null;
  checkedItems: Set<string>;
}

function loadPersistedState(): Partial<MealPlanState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return {
      savedRecipes: parsed.savedRecipes ?? [],
      plannedMeals: parsed.plannedMeals ?? [],
    };
  } catch {
    return {};
  }
}

const initialState: MealPlanState = {
  savedRecipes: [],
  plannedMeals: [],
  searchQuery: '',
  searchResults: [],
  loading: false,
  error: null,
  checkedItems: new Set(),
  ...loadPersistedState(),
};

export const MealPlanStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),

  withComputed(({ plannedMeals, checkedItems }) => ({
    mealsPlannedCount: computed(() => plannedMeals().length),

    // Derived shopping list: aggregates ingredients across every planned
    // meal, scaling each ingredient by that meal's chosen servings vs. the
    // recipe's base servings (same ratio the ServingsPipe applies in the
    // UI), then merges duplicates and groups by aisle.
    shoppingList: computed<ShoppingListItem[]>(() => {
      const merged = new Map<string, ShoppingListItem>();
      for (const meal of plannedMeals()) {
        const ratio = meal.recipe.servings ? meal.servings / meal.recipe.servings : 1;
        for (const ing of meal.recipe.ingredients) {
          const scaledAmount = Math.round(ing.amount * ratio * 100) / 100;
          const key = `${ing.name}:${ing.unit}`;
          const existing = merged.get(key);
          if (existing) {
            existing.amount += scaledAmount;
          } else {
            merged.set(key, {
              name: ing.name,
              amount: scaledAmount,
              unit: ing.unit,
              aisle: ing.aisle,
              checked: checkedItems().has(key),
            });
          }
        }
      }
      return Array.from(merged.values()).sort((a, b) => a.aisle.localeCompare(b.aisle));
    }),
  })),

  withMethods((store, api = inject(RecipeApiService)) => ({
    search: rxMethod<string>(
      pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap((query) =>
          api.searchRecipes(query).pipe(
            catchError(() => {
              patchState(store, {
                loading: false,
                error: 'Could not load recipes. Check your connection and try again.',
              });
              return of([]);
            })
          )
        ),
        tap((results) => patchState(store, { searchResults: results, loading: false }))
      )
    ),

    saveRecipe(recipe: Recipe): void {
      if (store.savedRecipes().some((r) => r.id === recipe.id)) return;
      patchState(store, { savedRecipes: [...store.savedRecipes(), recipe] });
    },

    deleteRecipe(id: string): void {
      patchState(store, {
        savedRecipes: store.savedRecipes().filter((r) => r.id !== id),
        // also unplan it if it was scheduled anywhere
        plannedMeals: store.plannedMeals().filter((m) => m.recipe.id !== id),
      });
    },

    planMeal(day: DayOfWeek, recipe: Recipe): void {
      const withoutExisting = store.plannedMeals().filter((m) => m.day !== day);
      patchState(store, {
        plannedMeals: [...withoutExisting, { day, recipe, servings: recipe.servings }],
      });
    },

    unplanMeal(day: DayOfWeek): void {
      patchState(store, { plannedMeals: store.plannedMeals().filter((m) => m.day !== day) });
    },

    updateMealServings(day: DayOfWeek, servings: number): void {
      if (servings < 1) return;
      patchState(store, {
        plannedMeals: store.plannedMeals().map((m) => (m.day === day ? { ...m, servings } : m)),
      });
    },

    clearWeek(): void {
      patchState(store, { plannedMeals: [] });
    },

    toggleChecked(itemKey: string): void {
      const next = new Set(store.checkedItems());
      next.has(itemKey) ? next.delete(itemKey) : next.add(itemKey);
      patchState(store, { checkedItems: next });
    },
  })),

  withHooks({
    onInit(store) {
      effect(() => {
        const snapshot = {
          savedRecipes: store.savedRecipes(),
          plannedMeals: store.plannedMeals(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      });
    },
  })
);