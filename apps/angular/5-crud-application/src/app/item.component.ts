import { Component, input, output } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-item',
  template: `
    @if (isError()) {
      <div class="error">Error: {{ isError() }}</div>
    } @else if (isUpdating()) {
      <mat-spinner diameter="25"></mat-spinner>
    } @else {
      {{ title() }}
      <div class="btn-group">
        <button (click)="onUpdate.emit()">Update</button>
        <button (click)="onDelete.emit()">Delete</button>
      </div>
    }
  `,
  host: {
    class: 'todo-item',
  },
  imports: [MatProgressSpinnerModule],
})
export class ItemComponent {
  isError = input<string | null | undefined>(null);
  title = input<string>('');
  isUpdating = input<boolean | null | undefined>(null);
  onDelete = output<void>();
  onUpdate = output<void>();
}
