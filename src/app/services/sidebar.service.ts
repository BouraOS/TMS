import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root', 
})
export class SidebarService {
  closed = signal(false);

  open() {
    this.closed.set(false);
  }

  close() {
    this.closed.set(true);
  }

  toggle() {
    this.closed.update((state) => !state);
  }
}
