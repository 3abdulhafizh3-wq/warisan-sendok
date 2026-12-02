import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  constructor(private readonly configService: ConfigService) {}

  formatFileUrl(file: Express.Multer.File, type: 'video' | 'image') {
    const apiUrl = this.configService.get<string>('API_URL', 'http://localhost:4000');
    const fileUrl = `${apiUrl}/uploads/${type}s/${file.filename}`;

    return {
      success: true,
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: fileUrl,
    };
  }
}

