import { Component, computed, input } from '@angular/core';
import { ICONS, type IconName, type IconShape } from '@core/ui/icon-set';

interface RenderShape {
  readonly tag: IconShape['tag'];
  readonly d?: string;
  readonly cx?: number;
  readonly cy?: number;
  readonly r?: number;
  readonly x1?: number;
  readonly y1?: number;
  readonly x2?: number;
  readonly y2?: number;
  readonly points?: string;
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly height?: number;
  readonly rx?: number;
}

@Component({
  selector: 'ide-icon',
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="strokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      @for (shape of shapes(); track $index) {
        @switch (shape.tag) {
          @case ('path') {
            <svg:path [attr.d]="shape.d" />
          }
          @case ('circle') {
            <svg:circle [attr.cx]="shape.cx" [attr.cy]="shape.cy" [attr.r]="shape.r" />
          }
          @case ('line') {
            <svg:line [attr.x1]="shape.x1" [attr.y1]="shape.y1" [attr.x2]="shape.x2" [attr.y2]="shape.y2" />
          }
          @case ('polyline') {
            <svg:polyline [attr.points]="shape.points" />
          }
          @case ('polygon') {
            <svg:polygon [attr.points]="shape.points" />
          }
          @case ('rect') {
            <svg:rect
              [attr.x]="shape.x"
              [attr.y]="shape.y"
              [attr.width]="shape.width"
              [attr.height]="shape.height"
              [attr.rx]="shape.rx"
            />
          }
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      line-height: 0;
    }
    svg {
      width: 1em;
      height: 1em;
    }
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly strokeWidth = input(2);

  protected readonly shapes = computed<readonly RenderShape[]>(() => ICONS[this.name()]);
}
