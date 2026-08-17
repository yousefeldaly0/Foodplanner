import { Component, inject } from '@angular/core';
import { MealPlanStore } from '../../store/meal-plan.store';

@Component({
  selector: 'app-shopping-list',
  standalone: true,
  template: `
    <h2>Shopping list</h2>
    <p>Auto-built from {{ store.mealsPlannedCount() }} planned meals</p>

    @for (item of store.shoppingList(); track item.name + item.unit) {
      <label class="list-item">
        <input
          type="checkbox"
          [checked]="item.checked"
          (change)="store.toggleChecked(item.name + ':' + item.unit)"
        />
        <span [class.checked]="item.checked">{{ item.name }}</span>
        <span class="amount">{{ item.amount }} {{ item.unit }}</span>
        <span class="aisle">{{ item.aisle }}</span>
      </label>
    }
  `,
})
export class ShoppingListComponent {
  store = inject(MealPlanStore);
}
