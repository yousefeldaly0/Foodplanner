export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  aisle: string;
}

export interface Recipe {
  id: string;
  title: string;
  thumbnail: string;
  cookTimeMinutes: number;
  servings: number;
  inSeason: boolean;
  ingredients: Ingredient[];
}

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface PlannedMeal {
  day: DayOfWeek;
  recipe: Recipe;
  servings: number; // user-adjustable, defaults to recipe.servings when planned
}

export interface ShoppingListItem {
  name: string;
  amount: number;
  unit: string;
  aisle: string;
  checked: boolean;
}