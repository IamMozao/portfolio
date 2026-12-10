import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { blank, type CodeLine } from '@domain/code/code-line';

@Component({
  selector: 'ide-code-view',
  imports: [RouterLink],
  templateUrl: './code-view.component.html',
  styleUrl: './code-view.component.scss',
})
export class CodeViewComponent {
  readonly lines = input.required<readonly CodeLine[]>();
  readonly minLines = input(0);
  readonly startAt = input(1);
  readonly highlight = input<string | null>(null);

  protected readonly rendered = computed(() => {
    const lines = this.lines();
    const padding = Math.max(0, this.minLines() - lines.length);
    return [...lines, ...Array.from({ length: padding }, blank)];
  });
}
