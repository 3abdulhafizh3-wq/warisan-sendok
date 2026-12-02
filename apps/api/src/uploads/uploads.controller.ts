import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { UploadsService } from './uploads.service';

const uploadBaseDir = process.env.VERCEL
  ? join('/tmp', 'uploads')
  : join(process.cwd(), 'uploads');
try {
  if (!existsSync(uploadBaseDir)) {
    mkdirSync(uploadBaseDir, { recursive: true });
  }
} catch {
  // Ignore on read-only environments; destination callback will create subdir lazily
}

@ApiTags('Uploads (Media Files)')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('video')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Upload video tutorial tutorial masak (MP4/WebM, maks 100MB)',
    description: 'Mengunggah video vertikal untuk postingan resep.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const dir = join(uploadBaseDir, 'videos');
          if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
          cb(null, dir);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `video-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(mp4|quicktime|webm|x-matroska)$/)) {
          return cb(new BadRequestException('Format video harus berupa MP4, MOV, atau WebM'), false);
        }
        cb(null, true);
      },
    }),
  )
  uploadVideo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File video wajib disertakan');
    return this.uploadsService.formatFileUrl(file, 'video');
  }

  @Post('image')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Upload foto bahan-bahan & thumbnail (JPG/PNG/WebP, maks 10MB)',
    description: 'Mengunggah foto bahan resep atau cover resep.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const dir = join(uploadBaseDir, 'images');
          if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
          cb(null, dir);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `img-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpeg|jpg|png|webp|avif)$/)) {
          return cb(new BadRequestException('Format gambar harus berupa JPG, PNG, atau WebP'), false);
        }
        cb(null, true);
      },
    }),
  )
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File gambar wajib disertakan');
    return this.uploadsService.formatFileUrl(file, 'image');
  }
}

