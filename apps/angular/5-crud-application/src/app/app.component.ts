import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { randText } from '@ngneat/falso';
import { AppService } from './app.service';
import { ItemComponent } from './item.component';

@Component({
  imports: [MatProgressSpinnerModule, ItemComponent],
  selector: 'app-root',
  template: `
    @if (isError()) {
      <div class="error">Error: {{ isError() }}</div>
    }
    @if (isFetching()) {
      <mat-spinner></mat-spinner>
    }
    <section class="list">
      @for (todo of todos(); track todo.id) {
        <app-item
          [title]="todo.title"
          [isError]="todo.error"
          [isUpdating]="todo.isUpdating"
          (onDelete)="delete(todo)"
          (onUpdate)="update(todo)"></app-item>
      }
    </section>
  `,
  styles: [
    `
      .list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1rem;
      }
      .todo-item {
        display: flex !important;
        justify-content: space-between !important;
        align-items: center !important;
        padding: 0.5rem !important;
        border: 1px solid #ccc !important;
        border-radius: 4px !important;
      }
    `,
  ],
})
export class AppComponent implements OnInit {
  appService = inject(AppService);

  #todos = this.appService.todos;
  todos = computed(() => this.#todos());
  isFetching = signal(false);
  isUpdating = signal<number | null>(null);
  isError = signal<string | null | undefined>(null);

  ngOnInit(): void {
    this.appService.fetchTodos(
      (isLoading) => this.isFetching.set(isLoading),
      (error) => this.isError.set('Failed to fetch todos: ' + error.message),
    );
  }

  delete(todo: any) {
    this.appService.deleteTodo(
      todo,
      (isLoading) =>
        this.#todos.update((todos) =>
          todos.map((t) =>
            t.id === todo.id ? { ...t, isUpdating: isLoading } : t,
          ),
        ),
      (error) =>
        this.#todos.update((todos) =>
          todos.map((t) =>
            t.id === todo.id
              ? { ...t, error: 'Failed to delete todo: ' + error.message }
              : t,
          ),
        ),
    );
  }
  update(todo: any) {
    this.appService.updateTodo(
      {
        ...todo,
        title: randText(),
      },
      (isLoading) =>
        this.#todos.update((todos) =>
          todos.map((t) =>
            t.id === todo.id ? { ...t, isUpdating: isLoading } : t,
          ),
        ),
      (error) =>
        this.#todos.update((todos) =>
          todos.map((t) =>
            t.id === todo.id
              ? { ...t, error: 'Failed to update todo: ' + error.message }
              : t,
          ),
        ),
    );
  }
}
