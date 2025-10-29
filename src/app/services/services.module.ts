import { NgModule } from '@angular/core';
import { AuthService } from './auth.service';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { httpInterceptor } from '../http/http.interceptor';

@NgModule({
  providers: [
    AuthService,
    {
      provide: HTTP_INTERCEPTORS,
      useValue: httpInterceptor,
      multi: true
    }
  ],
})
export class ServicesModule {}
