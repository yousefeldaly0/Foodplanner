import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';

/**
 * Structural directive: *appIfInSeason="recipe.inSeason"
 * Mirrors *ngIf's mechanics but named for this domain, showing how a
 * custom structural directive attaches/detaches an embedded view.
 */
@Directive({ selector: '[appIfInSeason]', standalone: true })
export class IfInSeasonDirective {
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private hasView = false;

  @Input() set appIfInSeason(inSeason: boolean) {
    if (inSeason && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!inSeason && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}
