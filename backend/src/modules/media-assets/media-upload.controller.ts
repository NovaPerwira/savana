import { randomUUID } from 'node:crypto';
import { unlinkSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { appConfig } from '../../config/app.config.js';
import { MediaAssetsService } from './media-assets.service.js';
import { looksLikeItsExtension } from './upload-check.js';

const ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.pdf']);
const MAX_BYTES = 5 * 1024 * 1024;

@UseGuards(JwtAuthGuard)
@Controller('admin/media-assets')
export class MediaUploadController {
  constructor(private readonly service: MediaAssetsService) {}

  /** multipart: `file` (required), `alt_text`, `tag`, `show_in_gallery`. Served back from `/storage/<name>`. */
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_BYTES },
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, resolve(appConfig().uploadsDir)),
        // Random name: the client's file name is never trusted for the path.
        filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
      }),
      fileFilter: (_req, file, cb) =>
        ALLOWED.has(extname(file.originalname).toLowerCase())
          ? cb(null, true)
          : cb(new BadRequestException('Only jpg, png, webp, gif, svg, and pdf files are allowed'), false),
    }),
  )
  upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: { alt_text?: string; tag?: string; show_in_gallery?: string },
  ) {
    if (!file) throw new BadRequestException('A file is required (field "file")');
    // multer only checked the extension: make sure the content is what the extension says, or remove the file again.
    if (!looksLikeItsExtension(file.path, file.originalname)) {
      unlinkSync(file.path);
      throw new BadRequestException('The file content does not match its type (SVG files must not contain script)');
    }
    return this.service.create({
      file_path: `/storage/${file.filename}`,
      alt_text: body.alt_text || null,
      tag: body.tag || null,
      show_in_gallery: body.show_in_gallery === 'true',
    });
  }
}
