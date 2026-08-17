import { Component, inject } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MealPlanStore } from '../../store/meal-plan.store';
import { Recipe } from '../../models/recipe.model';

const UNIT_OPTIONS = ['', 'g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'oz', 'lb', 'pinch', 'unit'];

@Component({
  selector: 'app-add-recipe-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <label>
        Title
        <input formControlName="title" />
      </label>
      @if (form.controls.title.touched && form.controls.title.invalid) {
        <p class="error">Give the recipe a name.</p>
      }

      <label>
        Cook time (minutes)
        <input type="number" formControlName="cookTimeMinutes" />
      </label>

      <label>
        Servings
        <input type="number" formControlName="servings" />
      </label>

      <h4>Ingredients</h4>
      <div formArrayName="ingredients">
        @for (group of ingredients.controls; track $index) {
          <div [formGroupName]="$index" class="ingredient-row">
            <input formControlName="name" placeholder="Ingredient" />
            <input formControlName="amount" type="number" placeholder="Amount" />
            <select formControlName="unit">
              @for (unit of unitOptions; track unit) {
                <option [value]="unit">{{ unit || 'unit' }}</option>
              }
            </select>
            <button type="button" class="remove-btn" (click)="removeIngredient($index)">Remove</button>
          </div>
        }
      </div>
      <button type="button" (click)="addIngredient()">Add ingredient</button>

      <button type="submit" [disabled]="form.invalid">Save recipe</button>

      @if (saved()) {
        <p class="success">Recipe saved! Check the Planner page.</p>
      }
    </form>
  `,
})
export class AddRecipeFormComponent {
  private fb = inject(FormBuilder);
  private store = inject(MealPlanStore);

  unitOptions = UNIT_OPTIONS;

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    cookTimeMinutes: [30, [Validators.required, Validators.min(1)]],
    servings: [4, [Validators.required, Validators.min(1)]],
    ingredients: this.fb.array([this.buildIngredientGroup()]),
  });

  savedFlag = false;
  saved = () => this.savedFlag;

  get ingredients(): FormArray {
    return this.form.controls.ingredients;
  }

  private buildIngredientGroup() {
    return this.fb.nonNullable.group({
      name: ['', Validators.required],
      amount: [1, [Validators.required, Validators.min(0)]],
      unit: [''],
    });
  }

  addIngredient(): void {
    this.ingredients.push(this.buildIngredientGroup());
  }

  removeIngredient(index: number): void {
    this.ingredients.removeAt(index);
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const recipe: Recipe = {
      id: crypto.randomUUID(),
      title: value.title,
      thumbnail: '',
      cookTimeMinutes: value.cookTimeMinutes,
      servings: value.servings,
      inSeason: true,
      ingredients: value.ingredients.map((i) => ({ ...i, aisle: 'Pantry' })),
    };
    this.store.saveRecipe(recipe);
    this.form.reset({ title: '', cookTimeMinutes: 30, servings: 4 });
    this.ingredients.clear();
    this.addIngredient();

    this.savedFlag = true;
    setTimeout(() => (this.savedFlag = false), 2500);
  }
}