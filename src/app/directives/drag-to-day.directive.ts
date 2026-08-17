import { Directive, ElementRef, EventEmitter, HostListener, Output, inject } from '@angular/core';
import { Recipe } from '../models/recipe.model';

/**
 * Attribute directive: <div appDragToDay (recipeDropped)="onDrop($event)">
 * Handles native HTML5 drag events and toggles a highlight class on
 * dragover, then emits the dropped recipe to the host component.
 */
@Directive({ selector: '[appDragToDay]', standalone: true })
export class DragToDayDirective {
  private el = inject(ElementRef<HTMLElement>);

  @Output() recipeDropped = new EventEmitter<Recipe>();

  // dragenter must also call preventDefault or some browsers (notably
  // Firefox) refuse to allow a drop on this element at all.
  @HostListener('dragenter', ['$event'])
  onDragEnter(event: DragEvent): void {
    event.preventDefault();
    this.el.nativeElement.classList.add('drag-highlight');
  }

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  @HostListener('dragleave')
  onDragLeave(): void {
    this.el.nativeElement.classList.remove('drag-highlight');
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.el.nativeElement.classList.remove('drag-highlight');
    const raw = event.dataTransfer?.getData('application/json');
    if (raw) {
      this.recipeDropped.emit(JSON.parse(raw) as Recipe);
    }
  }
} 