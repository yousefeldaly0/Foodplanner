import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, catchError, of } from 'rxjs';
import { Recipe, Ingredient } from '../models/recipe.model';

// TheMealDB free API - no key required for the v1/1 test endpoint.
const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  [key: `strIngredient${number}`]: string | undefined;
  [key: `strMeasure${number}`]: string | undefined;
}

interface MealDbResponse {
  meals: MealDbMeal[] | null;
}

@Injectable({ providedIn: 'root' })
export class RecipeApiService {
  private http = inject(HttpClient);

  // Debounced search calls this - one HTTP call per keystroke batch.
  searchRecipes(query: string): Observable<Recipe[]> {
    if (!query.trim()) {
      return of([]);
    }
    return this.http.get<MealDbResponse>(`${BASE_URL}/search.php`, { params: { s: query } }).pipe(
      map((res) => (res.meals ?? []).map(toRecipe)),
      catchError(() => of([]))
    );
  }

  getRecipeById(id: string): Observable<Recipe | null> {
    return this.http.get<MealDbResponse>(`${BASE_URL}/lookup.php`, { params: { i: id } }).pipe(
      map((res) => (res.meals?.[0] ? toRecipe(res.meals[0]) : null)),
      catchError(() => of(null))
    );
  }

  // forkJoin batches multiple recipe detail lookups into one combined stream,
  // used when hydrating full ingredient lists for everything in the planner.
  getRecipesByIds(ids: string[]): Observable<Recipe[]> {
    if (ids.length === 0) {
      return of([]);
    }
    return forkJoin(ids.map((id) => this.getRecipeById(id))).pipe(
      map((recipes) => recipes.filter((r): r is Recipe => r !== null))
    );
  }
}

function toRecipe(meal: MealDbMeal): Recipe {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (name && name.trim()) {
      ingredients.push(parseIngredient(name.trim(), measure?.trim() ?? ''));
    }
  }
  return {
    id: meal.idMeal,
    title: meal.strMeal,
    thumbnail: meal.strMealThumb,
    cookTimeMinutes: 30, // MealDB doesn't provide this - defaulted for demo purposes
    servings: 4,
    inSeason: true,
    ingredients,
  };
}

function parseIngredient(name: string, measure: string): Ingredient {
  const match = measure.match(/^([\d./]+)\s*(\w*)/);
  const amount = match ? parseFraction(match[1]) : 1;
  const unit = match?.[2] ?? measure;
  return { name, amount, unit, aisle: guessAisle(name) };
}

function parseFraction(value: string): number {
  if (value.includes('/')) {
    const [num, den] = value.split('/').map(Number);
    return den ? num / den : 1;
  }
  return Number(value) || 1;
}

function guessAisle(ingredientName: string): string {
  const n = ingredientName.toLowerCase();
  if (/chicken|beef|pork|fish|shrimp|tofu/.test(n)) return 'Protein';
  if (/onion|garlic|pepper|tomato|ginger|potato|carrot/.test(n)) return 'Produce';
  return 'Pantry';
}
