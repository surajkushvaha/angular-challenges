import { HttpClient } from '@angular/common/http';
import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, tap } from 'rxjs';

export interface TodoI {
  id: number;
  title: string;
  userId: number;
  completed: boolean;
  isUpdating?: boolean;
  error?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class AppService {
  private http = inject(HttpClient);
  todos = signal<TodoI[]>([]);
  readonly url = 'https://jsonplaceholder.typicode.com/todos';
  constructor(private destroyRef: DestroyRef) {}

  fetchTodos(
    isLoadingCallback?: (val: boolean) => void,
    errorCallback?: (error: any) => void,
  ) {
    isLoadingCallback?.(true);
    return this.http
      .get<TodoI[]>(this.url)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap((todos) => {
          this.todos.set(todos);
          isLoadingCallback?.(false);
        }),
        catchError((error: any) => {
          isLoadingCallback?.(false);
          if (errorCallback) {
            errorCallback(error);
          }
          return EMPTY;
        }),
      )
      .subscribe();
  }

  updateTodo(
    todo: TodoI,
    isLoadingCallback?: (val: boolean) => void,
    errorCallback?: (error: any) => void,
  ) {
    isLoadingCallback?.(true);
    return this.http
      .put<TodoI>(this.url + `/${todo.id}`, JSON.stringify(todo), {
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap((updatedTodo) => {
          isLoadingCallback?.(false);
          return this.todos.update((todos) =>
            todos.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)),
          );
        }),
        catchError((error: any) => {
          isLoadingCallback?.(false);
          if (errorCallback) {
            errorCallback(error);
          }
          return EMPTY;
        }),
      )
      .subscribe();
  }

  deleteTodo(
    todo: TodoI,
    isLoadingCallback?: (val: boolean) => void,
    errorCallback?: (error: any) => void,
  ) {
    isLoadingCallback?.(true);
    return this.http
      .delete(this.url + `/${todo.id}`)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap(() => {
          isLoadingCallback?.(false),
            this.todos.update((todos) => todos.filter((t) => t.id !== todo.id));
        }),
        catchError((error: any) => {
          isLoadingCallback?.(false);
          if (errorCallback) {
            errorCallback(error);
          }
          return EMPTY;
        }),
      )
      .subscribe();
  }
}
