import { Pipe, PipeTransform } from '@angular/core';

/**
 * Scales an ingredient amount from a recipe's base servings to a target
 * servings count. Usage: {{ 200 | servings: 4 : 6 }} -> 300
 */
@Pipe({ name: 'servings', standalone: true })
export class ServingsPipe implements PipeTransform {
  transform(amount: number, baseServings: number, targetServings: number): number {
    if (!baseServings) return amount;
    const scaled = (amount / baseServings) * targetServings;
    return Math.round(scaled * 100) / 100;
  }
}
