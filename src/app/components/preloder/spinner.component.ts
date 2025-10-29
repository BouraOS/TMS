import { Component } from '@angular/core';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { PreloaderSpinnerService } from '../../services/preloader-spinner.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [ ProgressSpinnerModule , CommonModule ],
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.css'
})
export class SpinnerComponent {
  isLoading = this.preloaderSpinnerService.isLoading();

  constructor(private preloaderSpinnerService: PreloaderSpinnerService) {}

}
