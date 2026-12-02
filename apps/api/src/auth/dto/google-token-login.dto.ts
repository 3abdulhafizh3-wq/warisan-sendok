import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GoogleTokenLoginDto {
  @ApiProperty({
    description: 'Google ID Token dari Google Sign-In SDK frontend',
    example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...',
  })
  @IsString()
  @IsNotEmpty({ message: 'Google ID Token / Access Token tidak boleh kosong' })
  idToken: string;
}

