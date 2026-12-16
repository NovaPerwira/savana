import { Module } from '@nestjs/common';
import { ButtonsController } from './buttons.controller.js';
import { ButtonsService } from './buttons.service.js';

@Module({
  controllers: [ButtonsController],
  providers: [ButtonsService],
  exports: [ButtonsService],
})
export class ButtonsModule {}
