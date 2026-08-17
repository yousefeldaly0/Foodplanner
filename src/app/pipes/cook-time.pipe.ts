import { Pipe, PipeTransform } from '@angular/core';

/** Formats raw minutes into a compact "1h 15m" style string. */
@Pipe({ name: 'cookTime', standalone: true })
export class CookTimePipe implements PipeTransform {
  transform(minutes: number): string {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`;
  }
}
