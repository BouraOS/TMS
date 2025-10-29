import { NgModule } from '@angular/core';
import { DateUtilityService } from './date-utility.service';
import { FakerService } from './faker.service';
import { HelpersService } from './helpers.service';
import { ToastService } from './toast.service';

@NgModule({
  providers: [DateUtilityService, FakerService, HelpersService, ToastService],
})
export class UtilitiesModule {}
