import { Component } from '@angular/core';
import { WorkbenchComponent } from '@shell/workbench/workbench.component';

@Component({
  selector: 'ide-root',
  imports: [WorkbenchComponent],
  template: `<ide-workbench />`,
})
export class App {}
