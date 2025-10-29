import { Injectable, Signal, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PreloaderSpinnerService {

  private loadingSignal = signal<boolean>(false);

  constructor() { }

  show() {
    this.loadingSignal.set(true);
  }

  hide() {
    this.loadingSignal.set(false);
  }

  isLoading() {
    return this.loadingSignal;
  }

}
