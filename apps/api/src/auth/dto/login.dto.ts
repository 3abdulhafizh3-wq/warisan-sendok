import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class LoginDto {
  @ApiPropertyOptional({ example: 'chef.arnold@dapur.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: 'chef.arnold@dapur.com atau chefindo' })
  @IsOptional()
  @IsString()
  emailOrUsername?: string;

  @ApiPropertyOptional({ example: 'Password123!' })
  @IsString()
  @IsNotEmpty({ message: 'Password tidak boleh kosong' })
  password: string;
}

