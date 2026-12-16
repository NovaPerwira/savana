import { Module } from '@nestjs/common';
import { SavanaInfoController } from './savana-info.controller.js';
import { SavanaInfoService } from './savana-info.service.js';

@Module({
  controllers: [SavanaInfoController],
  providers: [SavanaInfoService],
  exports: [SavanaInfoService],
})
export class SavanaInfoModule {}
