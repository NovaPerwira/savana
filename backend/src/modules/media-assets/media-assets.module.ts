import { Module } from '@nestjs/common';
import { MediaAssetsController } from './media-assets.controller.js';
import { MediaAssetsService } from './media-assets.service.js';
import { MediaUploadController } from './media-upload.controller.js';

@Module({
  // MediaUploadController first: `admin/media-assets/upload` must not be read as `:id`.
  controllers: [MediaUploadController, MediaAssetsController],
  providers: [MediaAssetsService],
  exports: [MediaAssetsService],
})
export class MediaAssetsModule {}
